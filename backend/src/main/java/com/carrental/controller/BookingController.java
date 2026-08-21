package com.carrental.controller;

import com.carrental.dto.ApiResponse;
import com.carrental.dto.BookingRequest;
import com.carrental.dto.BookingResponse;
import com.carrental.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@Tag(name = "Bookings", description = "Customer endpoints for creating and viewing car reservations")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @Operation(summary = "Submit a new car booking reservation")
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody BookingRequest request
    ) {
        BookingResponse response = bookingService.createBooking(userDetails.getUsername(), request);
        return new ResponseEntity<>(ApiResponse.success("Booking request submitted successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/my")
    @Operation(summary = "Get booking history for the logged-in customer")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        List<BookingResponse> list = bookingService.getUserBookings(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Bookings retrieved successfully", list));
    }

    @PutMapping("/{id}/cancel")
    @Operation(summary = "Cancel a customer booking")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id
    ) {
        BookingResponse response = bookingService.cancelBooking(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled successfully", response));
    }

    @PutMapping("/{id}/pay")
    @Operation(summary = "Simulate payment for a booking")
    public ResponseEntity<ApiResponse<BookingResponse>> payBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "id") Long id
    ) {
        BookingResponse response = bookingService.simulatePayment(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Payment completed successfully", response));
    }
}
