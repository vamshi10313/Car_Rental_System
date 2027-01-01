package com.carrental.payment.controller;

import com.carrental.payment.dto.PaymentDtos.PaymentRequest;
import com.carrental.payment.dto.PaymentDtos.PaymentResponse;
import com.carrental.payment.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/internal/payments")
public class InternalPaymentController {

    private final PaymentService paymentService;

    public InternalPaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/process")
    public PaymentResponse processPayment(@Valid @RequestBody PaymentRequest request) {
        // Called synchronously by booking-service after verifying ownership, APPROVED status, and server total
        return paymentService.processPayment(request, false, false);
    }

    @PostMapping("/refund/{bookingId}")
    public PaymentResponse refundBookingPayment(@PathVariable("bookingId") Long bookingId,
                                              @RequestParam(value = "reason", required = false) String reason) {
        return paymentService.refundByBookingId(bookingId, reason, false);
    }
}
