package com.carrental.controller;

import com.carrental.dto.*;
import com.carrental.entity.Booking;
import com.carrental.entity.Brand;
import com.carrental.service.AdminService;
import com.carrental.service.BrandService;
import com.carrental.service.CarService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@Tag(name = "Admin Operations", description = "Endpoints restricted to Administrators for fleet and booking management")
public class AdminController {

    private final AdminService adminService;
    private final CarService carService;
    private final BrandService brandService;

    public AdminController(AdminService adminService, CarService carService, BrandService brandService) {
        this.adminService = adminService;
        this.carService = carService;
        this.brandService = brandService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get admin dashboard statistics and metrics")
    public ResponseEntity<ApiResponse<DashboardStatsDto>> getDashboardStats() {
        DashboardStatsDto stats = adminService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.success("Dashboard statistics loaded", stats));
    }

    // --- Garages Management & Approvals ---

    @GetMapping("/garages")
    @Operation(summary = "Get all registered garages with optional status filter (PENDING, APPROVED, REJECTED, SUSPENDED)")
    public ResponseEntity<ApiResponse<List<GarageDto>>> getAllGarages(
            @RequestParam(name = "status", required = false) com.carrental.entity.Garage.GarageStatus status
    ) {
        List<GarageDto> garages = adminService.getAllGarages(status);
        return ResponseEntity.ok(ApiResponse.success("Garages retrieved", garages));
    }

    @PutMapping("/garages/{id}/status")
    @Operation(summary = "Update garage status (Approve, Reject, Suspend)")
    public ResponseEntity<ApiResponse<GarageDto>> updateGarageStatus(
            @PathVariable(name = "id") Long id,
            @RequestParam(name = "status") com.carrental.entity.Garage.GarageStatus status
    ) {
        GarageDto updated = adminService.updateGarageStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Garage status updated to " + status, updated));
    }

    // --- Bookings Management ---

    @GetMapping("/bookings")
    @Operation(summary = "Get all rental bookings with optional status filter")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getAllBookings(
            @RequestParam(name = "status", required = false) Booking.BookingStatus status
    ) {
        List<BookingResponse> bookings = adminService.getAllBookings(status);
        return ResponseEntity.ok(ApiResponse.success("Bookings loaded", bookings));
    }

    @PutMapping("/bookings/{id}/status")
    @Operation(summary = "Update status of a booking (APPROVED, REJECTED, COMPLETED, CANCELLED)")
    public ResponseEntity<ApiResponse<BookingResponse>> updateBookingStatus(
            @PathVariable(name = "id") Long id,
            @RequestParam(name = "status") Booking.BookingStatus status
    ) {
        BookingResponse updated = adminService.updateBookingStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Booking status updated to " + status, updated));
    }

    // --- Car Fleet Management ---

    @PostMapping("/cars")
    @Operation(summary = "Add a new vehicle to fleet")
    public ResponseEntity<ApiResponse<CarDto>> createCar(@Valid @RequestBody CarDto dto) {
        CarDto created = carService.createCar(dto);
        return new ResponseEntity<>(ApiResponse.success("Car added successfully", created), HttpStatus.CREATED);
    }

    @PutMapping("/cars/{id}")
    @Operation(summary = "Update an existing vehicle")
    public ResponseEntity<ApiResponse<CarDto>> updateCar(@PathVariable(name = "id") Long id, @Valid @RequestBody CarDto dto) {
        CarDto updated = carService.updateCar(id, dto);
        return ResponseEntity.ok(ApiResponse.success("Car updated successfully", updated));
    }

    @DeleteMapping("/cars/{id}")
    @Operation(summary = "Delete a vehicle from fleet")
    public ResponseEntity<ApiResponse<Void>> deleteCar(@PathVariable(name = "id") Long id) {
        carService.deleteCar(id);
        return ResponseEntity.ok(ApiResponse.success("Car deleted successfully", null));
    }

    @PatchMapping("/cars/{id}/toggle-status")
    @Operation(summary = "Toggle availability status of a vehicle")
    public ResponseEntity<ApiResponse<CarDto>> toggleCarStatus(@PathVariable(name = "id") Long id) {
        CarDto updated = carService.toggleAvailability(id);
        return ResponseEntity.ok(ApiResponse.success("Car availability toggled", updated));
    }

    // --- Brands Management ---

    @PostMapping("/brands")
    @Operation(summary = "Add a new car manufacturer brand")
    public ResponseEntity<ApiResponse<Brand>> createBrand(@Valid @RequestBody Brand brand) {
        Brand created = brandService.createBrand(brand);
        return new ResponseEntity<>(ApiResponse.success("Brand created successfully", created), HttpStatus.CREATED);
    }

    @PutMapping("/brands/{id}")
    @Operation(summary = "Update a brand")
    public ResponseEntity<ApiResponse<Brand>> updateBrand(@PathVariable(name = "id") Long id, @Valid @RequestBody Brand brand) {
        Brand updated = brandService.updateBrand(id, brand);
        return ResponseEntity.ok(ApiResponse.success("Brand updated successfully", updated));
    }

    @DeleteMapping("/brands/{id}")
    @Operation(summary = "Delete a brand")
    public ResponseEntity<ApiResponse<Void>> deleteBrand(@PathVariable(name = "id") Long id) {
        brandService.deleteBrand(id);
        return ResponseEntity.ok(ApiResponse.success("Brand deleted successfully", null));
    }

    // --- Users Management ---

    @GetMapping("/users")
    @Operation(summary = "Get list of all users")
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllUsers() {
        List<UserDto> users = adminService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.success("Users retrieved", users));
    }

    // --- Platform Analytics ---

    @GetMapping("/analytics")
    @Operation(summary = "Get platform-wide analytics and performance charts data")
    public ResponseEntity<ApiResponse<AdminAnalyticsDto>> getAnalytics() {
        AdminAnalyticsDto analytics = adminService.getAnalytics();
        return ResponseEntity.ok(ApiResponse.success("Analytics data loaded", analytics));
    }
}
