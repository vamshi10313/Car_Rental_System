package com.carrental.booking.controller;

import com.carrental.booking.dto.ApiResponse;
import com.carrental.booking.dto.AvailabilityDto;
import com.carrental.booking.dto.BookingRequest;
import com.carrental.booking.dto.BookingResponse;
import com.carrental.booking.dto.DashboardAnalyticsDtos.CustomerDashboardDto;
import com.carrental.booking.dto.SupportDtos.ComplaintRequest;
import com.carrental.booking.dto.SupportDtos.ReviewRequest;
import com.carrental.booking.entity.Booking;
import com.carrental.booking.entity.Complaint;
import com.carrental.booking.entity.Review;
import com.carrental.booking.service.BookingService;
import com.carrental.booking.service.SupportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer")
public class CustomerBookingController {

    private final BookingService bookingService;
    private final SupportService supportService;

    public CustomerBookingController(BookingService bookingService, SupportService supportService) {
        this.bookingService = bookingService;
        this.supportService = supportService;
    }

    @PostMapping("/cars/check-availability")
    public ResponseEntity<ApiResponse<AvailabilityDto.Response>> checkCarAvailability(
            @Valid @RequestBody AvailabilityDto.Request request) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.checkAvailability(request)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<CustomerDashboardDto>> getDashboard(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getCustomerDashboard(auth.getName())));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @PostMapping("/bookings")
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
            Authentication auth, @Valid @RequestBody BookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(
                "Booking request created successfully. Waiting for garage owner review.",
                bookingService.createBooking(auth.getName(), request)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings(
            Authentication auth,
            @RequestParam(name = "status", required = false) Booking.BookingStatus status,
            @RequestParam(name = "search", required = false) String search) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getMyBookings(auth.getName(), status, search)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @GetMapping("/bookings/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(Authentication auth, @PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getCustomerBookingById(auth.getName(), id)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @PatchMapping("/bookings/{id}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(Authentication auth, @PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled successfully.",
                bookingService.cancelBooking(auth.getName(), id)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @PostMapping("/bookings/{id}/pay")
    public ResponseEntity<ApiResponse<BookingResponse>> payBooking(Authentication auth, @PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success("Payment completed successfully. Your vehicle is confirmed.",
                bookingService.payBooking(auth.getName(), id)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getUpcomingRentals(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getUpcomingRentals(auth.getName())));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getBookingHistory(
            Authentication auth, @RequestParam(name = "status", required = false) Booking.BookingStatus status) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getBookingHistory(auth.getName(), status)));
    }

    // --- Reviews & Complaints ---

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @PostMapping("/reviews")
    public ResponseEntity<ApiResponse<Review>> submitReview(
            Authentication auth, @Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.success("Thank you for your review!", supportService.submitReview(auth.getName(), request)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @GetMapping("/reviews/my")
    public ResponseEntity<ApiResponse<List<Review>>> getMyReviews(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(supportService.getMyReviews(auth.getName())));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @PostMapping("/complaints")
    public ResponseEntity<ApiResponse<Complaint>> submitComplaint(
            Authentication auth, @Valid @RequestBody ComplaintRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.success("Complaint submitted. Admin team will review it.", supportService.submitComplaint(auth.getName(), request)));
    }

    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    @GetMapping("/complaints")
    public ResponseEntity<ApiResponse<List<Complaint>>> getMyComplaints(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(supportService.getMyComplaints(auth.getName())));
    }
}
