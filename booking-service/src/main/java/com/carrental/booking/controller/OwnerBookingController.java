package com.carrental.booking.controller;

import com.carrental.booking.dto.ApiResponse;
import com.carrental.booking.dto.BookingResponse;
import com.carrental.booking.dto.DashboardAnalyticsDtos.OwnerAnalyticsDto;
import com.carrental.booking.dto.DashboardAnalyticsDtos.OwnerDashboardStatsDto;
import com.carrental.booking.dto.DashboardAnalyticsDtos.OwnerRevenueDto;
import com.carrental.booking.dto.OwnerCalendarEventDto;
import com.carrental.booking.entity.Booking;
import com.carrental.booking.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner")
@PreAuthorize("hasAuthority('ROLE_GARAGE_OWNER')")
public class OwnerBookingController {

    private final BookingService bookingService;

    public OwnerBookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getOwnerBookings(
            Authentication auth,
            @RequestParam(name = "status", required = false) Booking.BookingStatus status,
            @RequestParam(name = "search", required = false) String search) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getOwnerBookings(auth.getName(), status, search)));
    }

    @GetMapping("/bookings/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getOwnerBookingById(Authentication auth, @PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getOwnerBookingById(auth.getName(), id)));
    }

    @PatchMapping("/bookings/{id}/approve")
    public ResponseEntity<ApiResponse<BookingResponse>> approveBooking(Authentication auth, @PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success("Booking request approved successfully.",
                bookingService.approveBooking(auth.getName(), id)));
    }

    @PatchMapping("/bookings/{id}/reject")
    public ResponseEntity<ApiResponse<BookingResponse>> rejectBooking(Authentication auth, @PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success("Booking request rejected.",
                bookingService.rejectBooking(auth.getName(), id)));
    }

    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<ApiResponse<BookingResponse>> updateBookingStatus(
            Authentication auth, @PathVariable("id") Long id, @RequestParam("status") Booking.BookingStatus status) {
        return ResponseEntity.ok(ApiResponse.success("Booking status updated to " + status,
                bookingService.updateOwnerBookingStatus(auth.getName(), id, status)));
    }

    @GetMapping("/calendar")
    public ResponseEntity<ApiResponse<List<OwnerCalendarEventDto>>> getCalendar(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getOwnerCalendar(auth.getName())));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<OwnerDashboardStatsDto>> getDashboard(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getOwnerDashboard(auth.getName())));
    }

    @GetMapping("/revenue")
    public ResponseEntity<ApiResponse<OwnerRevenueDto>> getRevenue(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getOwnerRevenue(auth.getName())));
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<OwnerAnalyticsDto>> getAnalytics(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getOwnerAnalytics(auth.getName())));
    }
}
