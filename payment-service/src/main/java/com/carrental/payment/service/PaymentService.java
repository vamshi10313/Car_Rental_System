package com.carrental.payment.service;

import com.carrental.payment.client.BookingClient;
import com.carrental.payment.dto.PageResponse;
import com.carrental.payment.dto.PaymentDtos.BookingSummary;
import com.carrental.payment.dto.PaymentDtos.PaymentRequest;
import com.carrental.payment.dto.PaymentDtos.PaymentResponse;
import com.carrental.payment.entity.Payment;
import com.carrental.payment.entity.PaymentAttempt;
import com.carrental.payment.exception.GlobalExceptionHandler.BadRequestException;
import com.carrental.payment.exception.GlobalExceptionHandler.ResourceNotFoundException;
import com.carrental.payment.repository.PaymentAttemptRepository;
import com.carrental.payment.repository.PaymentRepository;
import feign.FeignException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private static final BigDecimal COMMISSION_RATE = new BigDecimal("0.15");

    private final PaymentRepository paymentRepository;
    private final PaymentAttemptRepository attemptRepository;
    private final BookingClient bookingClient;
    private final ConcurrentHashMap<Long, Object> bookingLocks = new ConcurrentHashMap<>();

    public PaymentService(PaymentRepository paymentRepository,
                          PaymentAttemptRepository attemptRepository,
                          BookingClient bookingClient) {
        this.paymentRepository = paymentRepository;
        this.attemptRepository = attemptRepository;
        this.bookingClient = bookingClient;
    }

    @Transactional
    public PaymentResponse initiatePayment(PaymentRequest request, boolean verifyBooking) {
        Object lock = bookingLocks.computeIfAbsent(request.getBookingId(), k -> new Object());
        synchronized (lock) {
            if (verifyBooking) {
                verifyExternalBookingPayment(request);
            }
            Optional<Payment> existing = paymentRepository.findByBookingIdForUpdate(request.getBookingId()).stream().findFirst();
            if (existing.isPresent()) {
                Payment current = existing.get();
                if (current.getStatus() == Payment.PaymentStatus.PAID) {
                    return PaymentResponse.fromEntity(current);
                }
                if (current.getStatus() == Payment.PaymentStatus.REFUNDED) {
                    throw new BadRequestException("Refunded bookings cannot be initiated for payment again.");
                }
                current.setUserId(request.getUserId());
                current.setAmount(request.getAmount().setScale(2, RoundingMode.HALF_UP));
                current.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "SIMULATED_CARD");
                current.setStatus(Payment.PaymentStatus.PENDING);
                Payment saved = paymentRepository.save(current);
                recordAttempt(saved, "Payment session initiated");
                return PaymentResponse.fromEntity(saved, attemptRepository.findByBookingIdOrderByCreatedAtDescIdDesc(saved.getBookingId()));
            }
            Payment p = new Payment();
            p.setBookingId(request.getBookingId());
            p.setUserId(request.getUserId());
            p.setAmount(request.getAmount().setScale(2, RoundingMode.HALF_UP));
            p.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "SIMULATED_CARD");
            p.setStatus(Payment.PaymentStatus.PENDING);
            Payment saved = paymentRepository.save(p);
            recordAttempt(saved, "Payment session initiated");
            return PaymentResponse.fromEntity(saved, attemptRepository.findByBookingIdOrderByCreatedAtDescIdDesc(saved.getBookingId()));
        }
    }

    // Do not roll back recorded FAILED attempt when throwing BadRequestException for simulated/gateway failure
    @Transactional(noRollbackFor = BadRequestException.class)
    public PaymentResponse processPayment(PaymentRequest request, boolean notifyBookingService, boolean verifyBooking) {
        Object lock = bookingLocks.computeIfAbsent(request.getBookingId(), k -> new Object());
        synchronized (lock) {
            if (verifyBooking) {
                verifyExternalBookingPayment(request);
            }
            if (request.getUserId() == null) {
                throw new BadRequestException("User identity could not be verified for payment");
            }

            Optional<Payment> existingOpt = paymentRepository.findByBookingIdForUpdate(request.getBookingId()).stream().findFirst();
            if (existingOpt.isPresent()) {
                Payment existing = existingOpt.get();
                if (existing.getStatus() == Payment.PaymentStatus.PAID) {
                    return PaymentResponse.fromEntity(existing);
                }
                if (existing.getStatus() == Payment.PaymentStatus.REFUNDED) {
                    throw new BadRequestException("This booking has already been refunded and cannot be re-paid.");
                }
            }

            Payment p = existingOpt.orElseGet(Payment::new);
            p.setBookingId(request.getBookingId());
            p.setUserId(request.getUserId());
            p.setAmount(request.getAmount().setScale(2, RoundingMode.HALF_UP));
            p.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "SIMULATED_CARD");

            if (request.isSimulateFailure()) {
                p.setStatus(Payment.PaymentStatus.FAILED);
                p.setTransactionRef("FAILED-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
                Payment failed = paymentRepository.save(p);
                recordAttempt(failed, "Simulated payment failure");
                throw new BadRequestException("Simulated payment failure");
            }

            p.setStatus(Payment.PaymentStatus.PAID);
            p.setTransactionRef("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            Payment saved = paymentRepository.save(p);
            recordAttempt(saved, "Payment captured");

            if (notifyBookingService) {
                try {
                    bookingClient.syncPaymentStatus(saved.getBookingId(), "PAID");
                } catch (Exception ex) {
                    log.warn("Could not sync PAID status back to booking-service for booking {}: {}", saved.getBookingId(), ex.getMessage());
                }
            }
            return PaymentResponse.fromEntity(saved, attemptRepository.findByBookingIdOrderByCreatedAtDescIdDesc(saved.getBookingId()));
        }
    }

    private void verifyExternalBookingPayment(PaymentRequest request) {
        if (request.getUserId() == null) {
            throw new AccessDeniedException("Authenticated user ID is required for payment");
        }
        BookingSummary booking;
        try {
            booking = bookingClient.getBookingById(request.getBookingId());
        } catch (FeignException.NotFound ex) {
            throw new ResourceNotFoundException("Booking not found with id: " + request.getBookingId());
        } catch (Exception ex) {
            throw new BadRequestException("Unable to verify booking details right now. Please try again.");
        }
        if (booking == null) {
            throw new ResourceNotFoundException("Booking not found with id: " + request.getBookingId());
        }
        if (!Objects.equals(booking.getUserId(), request.getUserId())) {
            throw new AccessDeniedException("You cannot pay for another customer's booking");
        }
        if (!"APPROVED".equalsIgnoreCase(booking.getStatus())) {
            throw new BadRequestException("Only APPROVED bookings can be paid. Current status: " + booking.getStatus());
        }
        if ("REFUNDED".equalsIgnoreCase(booking.getPaymentStatus())) {
            throw new BadRequestException("Refunded bookings cannot be paid again");
        }
        if (booking.getTotalPrice() == null || request.getAmount() == null
                || booking.getTotalPrice().compareTo(request.getAmount()) != 0) {
            throw new BadRequestException("Payment amount must match the booking total of ₹" + booking.getTotalPrice());
        }
    }

    @Transactional
    public PaymentResponse refundByBookingId(Long bookingId, String reason, boolean notifyBookingService) {
        Optional<Payment> latest = paymentRepository.findByBookingIdForUpdate(bookingId).stream().findFirst();
        if (latest.isEmpty() || latest.get().getStatus() != Payment.PaymentStatus.PAID) {
            if (latest.isPresent() && latest.get().getStatus() == Payment.PaymentStatus.REFUNDED) {
                return PaymentResponse.fromEntity(latest.get());
            }
            if (notifyBookingService) {
                throw new ResourceNotFoundException("No paid transaction found to refund for booking id: " + bookingId);
            }
            return null;
        }

        Payment tx = latest.get();
        tx.setStatus(Payment.PaymentStatus.REFUNDED);
        tx.setTransactionRef("REF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        if (reason != null && !reason.isBlank()) {
            tx.setRefundReason(reason.trim());
        }
        Payment saved = paymentRepository.save(tx);
        recordAttempt(saved, tx.getRefundReason() != null ? "Refunded: " + tx.getRefundReason() : "Refund issued");

        if (notifyBookingService) {
            try {
                bookingClient.syncPaymentStatus(bookingId, "REFUNDED");
            } catch (Exception ex) {
                log.warn("Could not sync REFUNDED status back to booking-service for booking {}: {}", bookingId, ex.getMessage());
            }
        }
        return PaymentResponse.fromEntity(saved, attemptRepository.findByBookingIdOrderByCreatedAtDescIdDesc(saved.getBookingId()));
    }

    public PaymentResponse getByBookingId(Long bookingId, Long requesterId, Authentication auth) {
        Payment p = paymentRepository.findTopByBookingIdOrderByCreatedAtDescIdDesc(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for booking id: " + bookingId));
        boolean isAdmin = auth != null && auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (!isAdmin && (requesterId == null || !Objects.equals(p.getUserId(), requesterId))) {
            throw new AccessDeniedException("You are not authorized to view this payment");
        }
        return PaymentResponse.fromEntity(p, attemptRepository.findByBookingIdOrderByCreatedAtDescIdDesc(bookingId));
    }

    public List<PaymentResponse> getMyPayments(Long userId) {
        return paymentRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(PaymentResponse::fromEntity).collect(Collectors.toList());
    }

    public PageResponse<PaymentResponse> getAdminPayments(Payment.PaymentStatus status, String search, int page, int size) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        Page<Payment> res = paymentRepository.searchAdminPayments(
                status, cleanSearch, PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size))));
        List<PaymentResponse> content = res.getContent().stream()
                .map(PaymentResponse::fromEntity)
                .collect(Collectors.toList());
        return new PageResponse<>(content, res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    public Map<String, Object> getAdminPaymentStats() {
        BigDecimal totalCollected = nonNull(paymentRepository.sumAmountByStatus(Payment.PaymentStatus.PAID));
        BigDecimal totalRefunded = nonNull(paymentRepository.sumAmountByStatus(Payment.PaymentStatus.REFUNDED));
        BigDecimal commission = totalCollected.multiply(COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal payouts = totalCollected.subtract(commission).setScale(2, RoundingMode.HALF_UP);

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalCollected", totalCollected);
        stats.put("totalRefunded", totalRefunded);
        stats.put("platformCommission15", commission);
        stats.put("partnerPayout85", payouts);
        stats.put("paidCount", paymentRepository.countByStatus(Payment.PaymentStatus.PAID));
        stats.put("refundedCount", paymentRepository.countByStatus(Payment.PaymentStatus.REFUNDED));
        stats.put("failedCount", paymentRepository.countByStatus(Payment.PaymentStatus.FAILED));
        stats.put("pendingCount", paymentRepository.countByStatus(Payment.PaymentStatus.PENDING));
        return stats;
    }

    private void recordAttempt(Payment payment, String note) {
        PaymentAttempt attempt = new PaymentAttempt();
        attempt.setPaymentId(payment.getId());
        attempt.setBookingId(payment.getBookingId());
        attempt.setUserId(payment.getUserId());
        attempt.setAmount(payment.getAmount());
        attempt.setStatus(payment.getStatus());
        attempt.setPaymentMethod(payment.getPaymentMethod());
        attempt.setTransactionRef(payment.getTransactionRef());
        attempt.setNote(note != null && note.length() > 500 ? note.substring(0, 500) : note);
        attemptRepository.save(attempt);
    }

    private BigDecimal nonNull(BigDecimal v) {
        return v != null ? v : BigDecimal.ZERO;
    }
}
