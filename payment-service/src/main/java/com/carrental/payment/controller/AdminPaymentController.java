package com.carrental.payment.controller;

import com.carrental.payment.dto.ApiResponse;
import com.carrental.payment.dto.PageResponse;
import com.carrental.payment.dto.PaymentDtos.PaymentResponse;
import com.carrental.payment.entity.Payment;
import com.carrental.payment.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/payments")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminPaymentController {

    private final PaymentService paymentService;

    public AdminPaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<PaymentResponse>>> getAllPayments(
            @RequestParam(name = "status", required = false) Payment.PaymentStatus status,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Payments retrieved",
                paymentService.getAdminPayments(status, search, page, size)));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPaymentStats() {
        return ResponseEntity.ok(ApiResponse.success("Payment statistics retrieved", paymentService.getAdminPaymentStats()));
    }

    @PostMapping("/refund/{bookingId}")
    public ResponseEntity<ApiResponse<PaymentResponse>> refundPayment(
            @PathVariable("bookingId") Long bookingId,
            @RequestBody(required = false) Map<String, String> body,
            @RequestParam(name = "reason", required = false) String reasonParam) {
        String reason = body != null && body.get("reason") != null ? body.get("reason") : reasonParam;
        return ResponseEntity.ok(ApiResponse.success("Payment refunded successfully",
                paymentService.refundByBookingId(bookingId, reason, true)));
    }
}
