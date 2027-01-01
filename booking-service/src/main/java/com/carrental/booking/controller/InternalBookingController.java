package com.carrental.booking.controller;

import com.carrental.booking.dto.AvailabilityDto;
import com.carrental.booking.dto.BookingResponse;
import com.carrental.booking.entity.Booking;
import com.carrental.booking.service.BookingService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Internal OpenFeign endpoints called by fleet-service and payment-service.
 */
@RestController
@RequestMapping("/internal/bookings")
public class InternalBookingController {

    private final BookingService bookingService;

    public InternalBookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/{id}")
    public BookingResponse getBookingById(@PathVariable("id") Long id) {
        return bookingService.getBookingInternal(id);
    }

    @GetMapping("/active-ranges")
    public Map<Long, List<AvailabilityDto.BookedRangeDto>> getActiveRanges(
            @RequestParam("carIds") List<Long> carIds,
            @RequestParam(value = "fromDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate) {
        return bookingService.getActiveRanges(carIds, fromDate);
    }

    @GetMapping("/count-by-car/{carId}")
    public Long countBookingsByCar(@PathVariable("carId") Long carId) {
        return bookingService.countBookingsByCar(carId);
    }

    @PutMapping("/{id}/payment-status")
    public void syncPaymentStatus(@PathVariable("id") Long id, @RequestParam("status") Booking.PaymentStatus status) {
        bookingService.syncPaymentStatus(id, status);
    }

    @PostMapping("/cancel-by-garage/{garageId}")
    public void cancelByGarage(@PathVariable("garageId") Long garageId,
                               @RequestParam(value = "reason", required = false) String reason) {
        bookingService.cancelBookingsForGarage(garageId, reason);
    }

    @PostMapping("/cancel-by-car/{carId}")
    public void cancelByCar(@PathVariable("carId") Long carId,
                            @RequestParam(value = "reason", required = false) String reason) {
        bookingService.cancelBookingsForCar(carId, reason);
    }
}
