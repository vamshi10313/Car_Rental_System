package com.carrental.fleet.client;

import com.carrental.fleet.dto.BookedRangeDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@FeignClient(name = "booking-service", path = "/internal/bookings")
public interface BookingClient {

    @GetMapping("/active-ranges")
    Map<Long, List<BookedRangeDto>> getActiveRanges(
            @RequestParam("carIds") List<Long> carIds,
            @RequestParam(value = "fromDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate
    );

    @GetMapping("/count-by-car/{carId}")
    Long countBookingsByCar(@PathVariable("carId") Long carId);

    @PostMapping("/cancel-by-garage/{garageId}")
    void cancelBookingsByGarage(@PathVariable("garageId") Long garageId,
                                @RequestParam(value = "reason", required = false) String reason);

    @PostMapping("/cancel-by-car/{carId}")
    void cancelBookingsByCar(@PathVariable("carId") Long carId,
                             @RequestParam(value = "reason", required = false) String reason);
}
