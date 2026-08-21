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
@Tag(name = "Garage Owner Portal", description = "Endpoints for rental shop owners to manage garage, fleet, and booking requests")
public class OwnerController {

    private final OwnerService ownerService;

    public OwnerController(OwnerService ownerService) {
        this.ownerService = ownerService;
    }

    @Operation(summary = "Get current owner's garage details")
    @GetMapping("/garage")
    public ResponseEntity<ApiResponse<GarageDto>> getOwnerGarage(@AuthenticationPrincipal UserDetails userDetails) {
        GarageDto garage = ownerService.getOwnerGarage(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(garage));
    }

    @Operation(summary = "Create or update current owner's garage profile (Requires Admin approval on new creation)")
    @PostMapping("/garage")
    public ResponseEntity<ApiResponse<GarageDto>> registerOrUpdateGarage(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody GarageRequest request) {
        GarageDto garage = ownerService.registerOrUpdateGarage(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Garage profile saved successfully. Awaiting admin approval if new.", garage));
    }

    @Operation(summary = "Get all cars in the owner's fleet")
    @GetMapping("/cars")
    public ResponseEntity<ApiResponse<List<CarDto>>> getOwnerCars(@AuthenticationPrincipal UserDetails userDetails) {
        List<CarDto> cars = ownerService.getOwnerCars(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(cars));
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

    @Operation(summary = "Delete a car from the owner's garage")
    @DeleteMapping("/cars/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCar(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id) {
        ownerService.deleteCarForOwner(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Car removed from fleet successfully", null));
    }

    @Operation(summary = "Get all booking requests for the owner's garage")
    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getOwnerBookings(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(name = "status", required = false) Booking.BookingStatus status) {
        List<BookingResponse> bookings = ownerService.getOwnerBookings(userDetails.getUsername(), status);
        return ResponseEntity.ok(ApiResponse.success(bookings));
    }

    @Operation(summary = "Accept, reject, or update booking status")
    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<ApiResponse<BookingResponse>> updateBookingStatus(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id,
            @RequestParam(name = "status") Booking.BookingStatus status) {
        BookingResponse response = ownerService.updateBookingStatus(userDetails.getUsername(), id, status);
        return ResponseEntity.ok(ApiResponse.success("Booking status updated to " + status, response));
    }

    @Operation(summary = "Get owner dashboard statistics, utilization, and revenue")
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<OwnerDashboardStatsDto>> getOwnerDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        OwnerDashboardStatsDto stats = ownerService.getOwnerDashboardStats(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
