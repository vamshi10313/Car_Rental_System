package com.carrental.controller;

import com.carrental.dto.*;
import com.carrental.entity.Booking;
import com.carrental.service.OwnerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner")
@PreAuthorize("hasAnyAuthority('ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
@Tag(name = "Garage Owner Portal", description = "Endpoints for rental shop owners to manage garage, fleet, booking requests, revenue, and analytics")
public class OwnerController {

    private final OwnerService ownerService;

    public OwnerController(OwnerService ownerService) {
        this.ownerService = ownerService;
    }

    // ==========================================
    // 1. DASHBOARD OVERVIEW
    // ==========================================
    @Operation(summary = "Get owner dashboard statistics, utilization, and revenue")
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<OwnerDashboardStatsDto>> getOwnerDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        OwnerDashboardStatsDto stats = ownerService.getOwnerDashboardStats(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    // ==========================================
    // 2. GARAGE MANAGEMENT
    // ==========================================
    @Operation(summary = "Get current owner's garage profile")
    @GetMapping("/garage")
    public ResponseEntity<ApiResponse<GarageDto>> getOwnerGarage(@AuthenticationPrincipal UserDetails userDetails) {
        GarageDto garage = ownerService.getOwnerGarage(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(garage));
    }

    @Operation(summary = "Create or update current owner's garage profile (Requires Admin approval on new creation)")
    @PostMapping("/garage")
    public ResponseEntity<ApiResponse<GarageDto>> registerGarage(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody GarageRequest request) {
        GarageDto garage = ownerService.registerOrUpdateGarage(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Garage profile saved successfully.", garage));
    }

    @Operation(summary = "Update current owner's garage profile")
    @PutMapping("/garage")
    public ResponseEntity<ApiResponse<GarageDto>> updateGarage(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody GarageRequest request) {
        GarageDto garage = ownerService.registerOrUpdateGarage(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Garage profile updated successfully.", garage));
    }

    // ==========================================
    // 3. FLEET (CAR) MANAGEMENT
    // ==========================================
    @Operation(summary = "Get all cars in the owner's fleet with optional search and availability filters")
    @GetMapping("/cars")
    public ResponseEntity<ApiResponse<List<CarDto>>> getOwnerCars(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "available", required = false) Boolean available) {
        List<CarDto> cars = ownerService.getOwnerCars(userDetails.getUsername(), search, available);
        return ResponseEntity.ok(ApiResponse.success(cars));
    }

    @Operation(summary = "Get single car by ID in the owner's fleet")
    @GetMapping("/cars/{id}")
    public ResponseEntity<ApiResponse<CarDto>> getOwnerCarById(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        CarDto car = ownerService.getOwnerCarById(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success(car));
    }

    @Operation(summary = "Add a new car to the owner's garage")
    @PostMapping("/cars")
    public ResponseEntity<ApiResponse<CarDto>> addCar(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CarDto dto) {
        CarDto created = ownerService.createCarForOwner(userDetails.getUsername(), dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Car added to garage fleet successfully", created));
    }

    @Operation(summary = "Update an existing car in the owner's fleet")
    @PutMapping("/cars/{id}")
    public ResponseEntity<ApiResponse<CarDto>> updateCar(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id,
            @Valid @RequestBody CarDto dto) {
        CarDto updated = ownerService.updateCarForOwner(userDetails.getUsername(), id, dto);
        return ResponseEntity.ok(ApiResponse.success("Car updated successfully", updated));
    }

    @Operation(summary = "Toggle availability / active status of a car")
    @PatchMapping("/cars/{id}/toggle-status")
    public ResponseEntity<ApiResponse<CarDto>> toggleCarStatus(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        CarDto updated = ownerService.toggleCarStatusForOwner(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Vehicle status toggled to " + (Boolean.TRUE.equals(updated.getAvailable()) ? "ACTIVE" : "INACTIVE"), updated));
    }

    @Operation(summary = "Delete or de-activate a car from the owner's garage")
    @DeleteMapping("/cars/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCar(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        ownerService.deleteCarForOwner(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Car removed/deactivated from fleet successfully", null));
    }

    // ==========================================
    // 4. BOOKINGS MANAGEMENT & CONFLICT AVOIDANCE
    // ==========================================
    @Operation(summary = "Get all booking requests for the owner's garage")
    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getOwnerBookings(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(name = "status", required = false) Booking.BookingStatus status,
            @RequestParam(name = "search", required = false) String search) {
        List<BookingResponse> bookings = ownerService.getOwnerBookings(userDetails.getUsername(), status, search);
        return ResponseEntity.ok(ApiResponse.success(bookings));
    }

    @Operation(summary = "Get single booking request details by ID")
    @GetMapping("/bookings/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getOwnerBookingById(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        BookingResponse booking = ownerService.getOwnerBookingById(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success(booking));
    }

    @Operation(summary = "Approve a pending booking with strict conflict validation")
    @PatchMapping("/bookings/{id}/approve")
    public ResponseEntity<ApiResponse<BookingResponse>> approveBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        BookingResponse response = ownerService.approveBooking(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Booking request approved successfully.", response));
    }

    @Operation(summary = "Reject a booking request")
    @PatchMapping("/bookings/{id}/reject")
    public ResponseEntity<ApiResponse<BookingResponse>> rejectBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        BookingResponse response = ownerService.rejectBooking(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Booking request rejected.", response));
    }

    @Operation(summary = "Update booking status (e.g. mark COMPLETED upon vehicle return)")
    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<ApiResponse<BookingResponse>> updateBookingStatus(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id,
            @RequestParam(name = "status") Booking.BookingStatus status) {
        BookingResponse response = ownerService.updateBookingStatus(userDetails.getUsername(), id, status);
        return ResponseEntity.ok(ApiResponse.success("Booking status updated to " + status, response));
    }

    // ==========================================
    // 5. CALENDAR & AVAILABILITY TIMELINE
    // ==========================================
    @Operation(summary = "Get fleet calendar and reservation schedules")
    @GetMapping("/calendar")
    public ResponseEntity<ApiResponse<List<OwnerCalendarEventDto>>> getOwnerCalendar(@AuthenticationPrincipal UserDetails userDetails) {
        List<OwnerCalendarEventDto> calendar = ownerService.getOwnerCalendar(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(calendar));
    }

    // ==========================================
    // 6. REVENUE & SETTLEMENT LEDGER
    // ==========================================
    @Operation(summary = "Get owner revenue, platform fee deductions, and per-car ledger")
    @GetMapping("/revenue")
    public ResponseEntity<ApiResponse<OwnerRevenueDto>> getOwnerRevenue(@AuthenticationPrincipal UserDetails userDetails) {
        OwnerRevenueDto revenue = ownerService.getOwnerRevenue(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(revenue));
    }

    // ==========================================
    // 7. ANALYTICS & FLEET METRICS
    // ==========================================
    @Operation(summary = "Get owner fleet analytics, utilization, and top performer stats")
    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<OwnerAnalyticsDto>> getOwnerAnalytics(@AuthenticationPrincipal UserDetails userDetails) {
        OwnerAnalyticsDto analytics = ownerService.getOwnerAnalytics(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(analytics));
    }

    // ==========================================
    // 8. PROFILE MANAGEMENT
    // ==========================================
    @Operation(summary = "Get owner personal profile details")
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> getOwnerProfile(@AuthenticationPrincipal UserDetails userDetails) {
        UserDto profile = ownerService.getOwnerProfile(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @Operation(summary = "Update owner personal profile details")
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> updateOwnerProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UserDto updateDto) {
        UserDto profile = ownerService.updateOwnerProfile(userDetails.getUsername(), updateDto);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", profile));
    }
}
