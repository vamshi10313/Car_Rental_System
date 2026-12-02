package com.carrental.controller;

import com.carrental.dto.*;
import com.carrental.entity.Booking;
import com.carrental.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/customer")
@Tag(name = "Customer Portal", description = "Endpoints for car rental customers to browse fleet, create bookings, view history, and manage profile")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // ==========================================
    // 1. DASHBOARD & OVERVIEW
    // ==========================================
    @Operation(summary = "Get customer dashboard overview, summary counts, and recommendations")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<CustomerDashboardDto>> getCustomerDashboard(
            @AuthenticationPrincipal UserDetails userDetails) {
        CustomerDashboardDto dto = customerService.getCustomerDashboard(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    // ==========================================
    // 2. FLEET BROWSING & AVAILABILITY
    // ==========================================
    @Operation(summary = "Browse and search available vehicles from verified garages")
    @GetMapping("/cars")
    public ResponseEntity<ApiResponse<List<CarDto>>> getAvailableCars(
            @RequestParam(name = "city", required = false) String city,
            @RequestParam(name = "brand", required = false) String brand,
            @RequestParam(name = "carType", required = false) String carType,
            @RequestParam(name = "fuelType", required = false) String fuelType,
            @RequestParam(name = "transmission", required = false) String transmission,
            @RequestParam(name = "minPrice", required = false) BigDecimal minPrice,
            @RequestParam(name = "maxPrice", required = false) BigDecimal maxPrice,
            @RequestParam(name = "seats", required = false) Integer seats,
            @RequestParam(name = "fromDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(name = "toDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(name = "search", required = false) String search) {
        List<CarDto> cars = customerService.getAvailableCars(city, brand, carType, fuelType, transmission, minPrice,
                maxPrice, seats, fromDate, toDate, search);
        return ResponseEntity.ok(ApiResponse.success(cars));
    }

    @Operation(summary = "Get detailed vehicle specs and booking schedule")
    @GetMapping("/cars/{id}")
    public ResponseEntity<ApiResponse<CarDto>> getCarDetails(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        String email = userDetails != null ? userDetails.getUsername() : null;
        CarDto car = customerService.getCarDetails(email, id);
        return ResponseEntity.ok(ApiResponse.success(car));
    }

    @Operation(summary = "Server-side availability and authoritative price check for selected date range")
    @PostMapping("/cars/check-availability")
    public ResponseEntity<ApiResponse<AvailabilityCheckResponse>> checkCarAvailability(
            @Valid @RequestBody AvailabilityCheckRequest request) {
        AvailabilityCheckResponse response = customerService.checkCarAvailability(request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // ==========================================
    // 3. BOOKINGS MANAGEMENT
    // ==========================================
    @Operation(summary = "Submit a new booking reservation request")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @PostMapping("/bookings")
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody BookingRequest request) {
        BookingResponse response = customerService.createBooking(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse
                .success("Booking request created successfully. Waiting for garage owner review.", response));
    }

    @Operation(summary = "Get all bookings for the authenticated customer")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(name = "status", required = false) Booking.BookingStatus status,
            @RequestParam(name = "search", required = false) String search) {
        List<BookingResponse> bookings = customerService.getMyBookings(userDetails.getUsername(), status, search);
        return ResponseEntity.ok(ApiResponse.success(bookings));
    }

    @Operation(summary = "Get specific booking details by ID")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @GetMapping("/bookings/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        BookingResponse booking = customerService.getBookingById(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success(booking));
    }

    @Operation(summary = "Cancel an eligible customer booking")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @PatchMapping("/bookings/{id}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        BookingResponse response = customerService.cancelBooking(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled successfully.", response));
    }

    @Operation(summary = "Simulate payment for an approved booking")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @PostMapping("/bookings/{id}/pay")
    public ResponseEntity<ApiResponse<BookingResponse>> payBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        BookingResponse response = customerService.payBooking(userDetails.getUsername(), id);
        return ResponseEntity
                .ok(ApiResponse.success("Payment completed successfully. Your vehicle is confirmed.", response));
    }

    @Operation(summary = "Get upcoming approved rentals")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getUpcomingRentals(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<BookingResponse> list = customerService.getUpcomingRentals(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @Operation(summary = "Get past booking history")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getBookingHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(name = "status", required = false) Booking.BookingStatus status) {
        List<BookingResponse> list = customerService.getBookingHistory(userDetails.getUsername(), status);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    // ==========================================
    // 4. FAVORITES MANAGEMENT
    // ==========================================
    @Operation(summary = "Get customer saved favorite cars")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @GetMapping("/favorites")
    public ResponseEntity<ApiResponse<List<CarDto>>> getFavorites(@AuthenticationPrincipal UserDetails userDetails) {
        List<CarDto> favorites = customerService.getFavorites(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(favorites));
    }

    @Operation(summary = "Save a vehicle to customer favorites")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @PostMapping("/favorites/{carId}")
    public ResponseEntity<ApiResponse<Void>> addFavorite(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "carId") Long carId) {
        customerService.addFavorite(userDetails.getUsername(), carId);
        return ResponseEntity.ok(ApiResponse.success("Vehicle added to favorites.", null));
    }

    @Operation(summary = "Remove a vehicle from customer favorites")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @DeleteMapping("/favorites/{carId}")
    public ResponseEntity<ApiResponse<Void>> removeFavorite(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "carId") Long carId) {
        customerService.removeFavorite(userDetails.getUsername(), carId);
        return ResponseEntity.ok(ApiResponse.success("Vehicle removed from favorites.", null));
    }

    // ==========================================
    // 5. PROFILE MANAGEMENT
    // ==========================================
    @Operation(summary = "Get customer profile details")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> getCustomerProfile(@AuthenticationPrincipal UserDetails userDetails) {
        UserDto profile = customerService.getCustomerProfile(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @Operation(summary = "Update customer contact profile")
    @PreAuthorize("hasAnyAuthority('ROLE_CUSTOMER', 'ROLE_GARAGE_OWNER', 'ROLE_ADMIN')")
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> updateCustomerProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UserDto updateDto) {
        UserDto profile = customerService.updateCustomerProfile(userDetails.getUsername(), updateDto);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully.", profile));
    }
}
