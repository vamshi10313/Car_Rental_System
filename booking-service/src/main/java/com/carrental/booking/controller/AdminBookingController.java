package com.carrental.booking.controller;

import com.carrental.booking.dto.ApiResponse;
import com.carrental.booking.dto.BookingResponse;
import com.carrental.booking.dto.DashboardAnalyticsDtos.AdminAnalyticsDto;
import com.carrental.booking.dto.DashboardAnalyticsDtos.AdminDashboardStatsDto;
import com.carrental.booking.dto.PageResponse;
import com.carrental.booking.dto.SupportDtos.ResolveComplaintRequest;
import com.carrental.booking.entity.Booking;
import com.carrental.booking.entity.Complaint;
import com.carrental.booking.entity.Review;
import com.carrental.booking.service.BookingService;
import com.carrental.booking.service.SupportService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminBookingController {

    private final BookingService bookingService;
    private final SupportService supportService;

    public AdminBookingController(BookingService bookingService, SupportService supportService) {
        this.bookingService = bookingService;
        this.supportService = supportService;
    }

    // Read-only Global Bookings for Dispute & Refund Oversight
    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<PageResponse<BookingResponse>>> getAllBookings(
            @RequestParam(name = "status", required = false) Booking.BookingStatus status,
            @RequestParam(name = "paymentStatus", required = false) Booking.PaymentStatus paymentStatus,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Bookings loaded",
                bookingService.getAdminBookings(status, paymentStatus, search, page, size)));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardStatsDto>> getDashboardStats() {
        return ResponseEntity.ok(ApiResponse.success("Dashboard statistics loaded", bookingService.getAdminDashboard()));
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<AdminAnalyticsDto>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.success("Analytics data loaded", bookingService.getAdminAnalytics()));
    }

    // --- Complaints Moderation ---

    @GetMapping("/complaints")
    public ResponseEntity<ApiResponse<PageResponse<Complaint>>> getComplaints(
            @RequestParam(name = "status", required = false) Complaint.ComplaintStatus status,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Complaints loaded",
                supportService.getAdminComplaints(status, search, page, size)));
    }

    @PutMapping("/complaints/{id}/resolve")
    public ResponseEntity<ApiResponse<Complaint>> resolveComplaint(
            @PathVariable("id") Long id,
            Authentication auth,
            @Valid @RequestBody ResolveComplaintRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Complaint updated",
                supportService.resolveComplaint(id, auth.getName(), request)));
    }

    // --- Reviews Moderation ---

    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<PageResponse<Review>>> getReviews(
            @RequestParam(name = "hidden", required = false) Boolean hidden,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Reviews loaded",
                supportService.getAdminReviews(hidden, search, page, size)));
    }

    @PatchMapping("/reviews/{id}/toggle-visibility")
    public ResponseEntity<ApiResponse<Review>> toggleReviewVisibility(@PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success("Review visibility updated",
                supportService.toggleReviewVisibility(id)));
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReview(@PathVariable("id") Long id) {
        supportService.deleteReview(id);
        return ResponseEntity.ok(ApiResponse.success("Review deleted", null));
    }
}
