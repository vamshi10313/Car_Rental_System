package com.carrental.payment.repository;

import com.carrental.payment.entity.Payment;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findTopByBookingIdOrderByCreatedAtDescIdDesc(Long bookingId);
    Optional<Payment> findTopByBookingIdAndStatusOrderByCreatedAtDescIdDesc(Long bookingId, Payment.PaymentStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Payment p WHERE p.bookingId = :bookingId ORDER BY p.createdAt DESC, p.id DESC")
    List<Payment> findByBookingIdForUpdate(@Param("bookingId") Long bookingId);
    default Optional<Payment> findTopByBookingIdOrderByCreatedAtDesc(Long bookingId) {
        return findTopByBookingIdOrderByCreatedAtDescIdDesc(bookingId);
    }
    default Optional<Payment> findTopByBookingIdAndStatusOrderByCreatedAtDesc(Long bookingId, Payment.PaymentStatus status) {
        return findTopByBookingIdAndStatusOrderByCreatedAtDescIdDesc(bookingId, status);
    }
    List<Payment> findByUserIdOrderByCreatedAtDesc(Long userId);
    long countByStatus(Payment.PaymentStatus status);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.status = :status")
    BigDecimal sumAmountByStatus(@Param("status") Payment.PaymentStatus status);

    @Query("SELECT p FROM Payment p WHERE " +
           "(:status IS NULL OR p.status = :status) AND " +
           "(:search IS NULL OR LOWER(COALESCE(p.transactionRef, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR CAST(p.bookingId AS string) LIKE CONCAT('%', :search, '%') " +
           "OR CAST(p.userId AS string) LIKE CONCAT('%', :search, '%')) " +
           "ORDER BY p.createdAt DESC")
    Page<Payment> searchAdminPayments(@Param("status") Payment.PaymentStatus status,
                                      @Param("search") String search,
                                      Pageable pageable);
}
