package com.carrental.booking.client;

import com.carrental.booking.dto.ExternalModels.PaymentDto;
import com.carrental.booking.dto.ExternalModels.PaymentRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "payment-service", path = "/internal/payments")
public interface PaymentClient {

    @PostMapping("/process")
    PaymentDto processPayment(@RequestBody PaymentRequest request);

    @PostMapping("/refund/{bookingId}")
    PaymentDto refundBookingPayment(@PathVariable("bookingId") Long bookingId,
                                    @org.springframework.web.bind.annotation.RequestParam(value = "reason", required = false) String reason);
}
