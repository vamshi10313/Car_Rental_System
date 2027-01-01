package com.carrental.payment.dto;

import com.carrental.payment.entity.Payment;
import com.carrental.payment.entity.PaymentAttempt;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class PaymentDtos {

    public static class PaymentRequest {
        @NotNull(message = "Booking ID is required")
        private Long bookingId;

        private Long userId;

        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be positive")
        private BigDecimal amount;

        private String paymentMethod = "SIMULATED_CARD";
        private boolean simulateFailure = false;

        public Long getBookingId() { return bookingId; }
        public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public boolean isSimulateFailure() { return simulateFailure; }
        public void setSimulateFailure(boolean simulateFailure) { this.simulateFailure = simulateFailure; }
    }

    public static class PaymentResponse {
        private Long id;
        private Long bookingId;
        private Long userId;
        private BigDecimal amount;
        private Payment.PaymentStatus status;
        private String paymentMethod;
        private String transactionRef;
        private String refundReason;
        private LocalDateTime createdAt;
        private List<PaymentAttemptDto> attempts;

        public static PaymentResponse fromEntity(Payment p) {
            return fromEntity(p, null);
        }

        public static PaymentResponse fromEntity(Payment p, List<PaymentAttempt> attemptEntities) {
            PaymentResponse r = new PaymentResponse();
            r.setId(p.getId());
            r.setBookingId(p.getBookingId());
            r.setUserId(p.getUserId());
            r.setAmount(p.getAmount());
            r.setStatus(p.getStatus());
            r.setPaymentMethod(p.getPaymentMethod());
            r.setTransactionRef(p.getTransactionRef());
            r.setRefundReason(p.getRefundReason());
            r.setCreatedAt(p.getCreatedAt());
            if (attemptEntities != null) {
                r.setAttempts(attemptEntities.stream().map(PaymentAttemptDto::fromEntity).toList());
            }
            return r;
        }

        public List<PaymentAttemptDto> getAttempts() { return attempts; }
        public void setAttempts(List<PaymentAttemptDto> attempts) { this.attempts = attempts; }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getBookingId() { return bookingId; }
        public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public Payment.PaymentStatus getStatus() { return status; }
        public void setStatus(Payment.PaymentStatus status) { this.status = status; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getTransactionRef() { return transactionRef; }
        public void setTransactionRef(String transactionRef) { this.transactionRef = transactionRef; }
        public String getRefundReason() { return refundReason; }
        public void setRefundReason(String refundReason) { this.refundReason = refundReason; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class PaymentAttemptDto {
        private Long id;
        private Payment.PaymentStatus status;
        private String paymentMethod;
        private String transactionRef;
        private String note;
        private BigDecimal amount;
        private LocalDateTime createdAt;

        public static PaymentAttemptDto fromEntity(PaymentAttempt a) {
            PaymentAttemptDto dto = new PaymentAttemptDto();
            dto.setId(a.getId());
            dto.setStatus(a.getStatus());
            dto.setPaymentMethod(a.getPaymentMethod());
            dto.setTransactionRef(a.getTransactionRef());
            dto.setNote(a.getNote());
            dto.setAmount(a.getAmount());
            dto.setCreatedAt(a.getCreatedAt());
            return dto;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Payment.PaymentStatus getStatus() { return status; }
        public void setStatus(Payment.PaymentStatus status) { this.status = status; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getTransactionRef() { return transactionRef; }
        public void setTransactionRef(String transactionRef) { this.transactionRef = transactionRef; }
        public String getNote() { return note; }
        public void setNote(String note) { this.note = note; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class BookingSummary {
        private Long id;
        private Long userId;
        private BigDecimal totalPrice;
        private String status;
        private String paymentStatus;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public BigDecimal getTotalPrice() { return totalPrice; }
        public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getPaymentStatus() { return paymentStatus; }
        public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
    }
}
