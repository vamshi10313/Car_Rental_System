package com.carrental.payment.controller;

import com.carrental.payment.dto.ApiResponse;
import com.carrental.payment.dto.PaymentDtos.PaymentRequest;
import com.carrental.payment.dto.PaymentDtos.PaymentResponse;
import com.carrental.payment.service.PaymentService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @PostMapping("/initiate")
    public ResponseEntity<ApiResponse<PaymentResponse>> initiate(
            @Valid @RequestBody PaymentRequest request, HttpServletRequest req) {
        request.setUserId(req.getAttribute("jwtUserId") instanceof Long id ? id : null);
        return ResponseEntity.ok(ApiResponse.success("Payment initiated", paymentService.initiatePayment(request, true)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @PostMapping("/process")
    public ResponseEntity<ApiResponse<PaymentResponse>> process(
            @Valid @RequestBody PaymentRequest request, HttpServletRequest req) {
        request.setUserId(req.getAttribute("jwtUserId") instanceof Long id ? id : null);
        return ResponseEntity.ok(ApiResponse.success("Payment processed successfully", paymentService.processPayment(request, true, true)));
    }

    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @PostMapping("/refund/{bookingId}")
    public ResponseEntity<ApiResponse<PaymentResponse>> refund(
            @PathVariable("bookingId") Long bookingId,
            @RequestBody(required = false) Map<String, String> body,
            @RequestParam(name = "reason", required = false) String reasonParam) {
        String reason = body != null && body.get("reason") != null ? body.get("reason") : reasonParam;
        return ResponseEntity.ok(ApiResponse.success("Payment refunded successfully",
                paymentService.refundByBookingId(bookingId, reason, true)));
    }

    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_ADMIN')")
    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getByBooking(
            @PathVariable("bookingId") Long bookingId, HttpServletRequest req, Authentication auth) {
        Long requesterId = (req.getAttribute("jwtUserId") instanceof Long id) ? id : null;
        return ResponseEntity.ok(ApiResponse.success(paymentService.getByBookingId(bookingId, requesterId, auth)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getMyPayments(HttpServletRequest req) {
        Long userId = (req.getAttribute("jwtUserId") instanceof Long id) ? id : -1L;
        return ResponseEntity.ok(ApiResponse.success(paymentService.getMyPayments(userId)));
    }
}
