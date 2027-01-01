package com.carrental.payment.client;

import com.carrental.payment.dto.PaymentDtos.BookingSummary;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * OpenFeign client used by payment-service to verify booking ownership/totals
 * and update Booking.paymentStatus when payments or refunds occur.
 */
@FeignClient(name = "booking-service", path = "/internal/bookings")
public interface BookingClient {

    @GetMapping("/{id}")
    BookingSummary getBookingById(@PathVariable("id") Long id);

    @PutMapping("/{id}/payment-status")
    void syncPaymentStatus(@PathVariable("id") Long id, @RequestParam("status") String status);
}
