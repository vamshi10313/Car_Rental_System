package com.carrental.payment.repository;

import com.carrental.payment.entity.PaymentAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentAttemptRepository extends JpaRepository<PaymentAttempt, Long> {
    List<PaymentAttempt> findByBookingIdOrderByCreatedAtDescIdDesc(Long bookingId);
}
