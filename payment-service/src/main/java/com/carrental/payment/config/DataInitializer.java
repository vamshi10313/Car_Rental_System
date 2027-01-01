package com.carrental.payment.config;

import com.carrental.payment.entity.Payment;
import com.carrental.payment.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final PaymentRepository paymentRepository;

    public DataInitializer(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (paymentRepository.count() > 0) {
            return;
        }
        log.info("Seeding historical sample payments matching booking-service in payment-service...");
        // Booking IDs 1..29 match booking-service DataInitializer (booking #26 is PENDING/unpaid)
        String[] amounts = {
                "285.00", "700.00", "360.00", "440.00", "900.00", "870.00", "640.00", "540.00", "660.00", "720.00",
                "550.00", "1040.00", "950.00", "340.00", "840.00", "525.00", "510.00", "780.00", "275.00", "280.00",
                "700.00", "550.00", "460.00", "285.00", "480.00", "870.00", "600.00", "900.00", "1040.00"
        };
        for (int i = 0; i < amounts.length; i++) {
            long bookingId = i + 1L;
            long userId = (i % 2 == 0) ? 8L : 9L;
            Payment p = new Payment();
            p.setBookingId(bookingId);
            p.setUserId(userId);
            p.setAmount(new BigDecimal(amounts[i]));
            p.setPaymentMethod("SIMULATED_CARD");
            if (bookingId == 26L) {
                p.setStatus(Payment.PaymentStatus.PENDING);
                p.setTransactionRef(null);
            } else {
                p.setStatus(Payment.PaymentStatus.PAID);
                p.setTransactionRef(String.format("TXN-SEED-%04d", bookingId));
            }
            paymentRepository.save(p);
        }
    }
}
