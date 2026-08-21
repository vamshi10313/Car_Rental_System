package com.carrental.controller;

import com.carrental.dto.ApiResponse;
import com.carrental.dto.CarDto;
import com.carrental.entity.Car;
import com.carrental.service.CarService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/cars")
@Tag(name = "Cars", description = "Public endpoints for browsing and searching cars")
public class CarController {

    private final CarService carService;

    public CarController(CarService carService) {
        this.carService = carService;
    }

    @GetMapping
    @Operation(summary = "Search and filter cars with optional location, garage, brand, dates, transmission, fuel type, price, etc.")
    public ResponseEntity<ApiResponse<List<CarDto>>> getCars(
            @RequestParam(name = "city", required = false) String city,
            @RequestParam(name = "garageId", required = false) Long garageId,
            @RequestParam(name = "brandId", required = false) Long brandId,
            @RequestParam(name = "transmission", required = false) Car.Transmission transmission,
            @RequestParam(name = "fuelType", required = false) Car.FuelType fuelType,
            @RequestParam(name = "carType", required = false) Car.CarType carType,
            @RequestParam(name = "minPrice", required = false) BigDecimal minPrice,
            @RequestParam(name = "maxPrice", required = false) BigDecimal maxPrice,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "availableOnly", required = false) Boolean availableOnly,
            @RequestParam(name = "startDate", required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate startDate,
            @RequestParam(name = "endDate", required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate endDate
    ) {
        List<CarDto> cars = carService.getAllCars(city, garageId, brandId, transmission, fuelType, carType, minPrice, maxPrice, search, availableOnly, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Cars retrieved successfully", cars));
    }

    @GetMapping("/featured")
    @Operation(summary = "Get featured cars for homepage showcase")
    public ResponseEntity<ApiResponse<List<CarDto>>> getFeaturedCars() {
        List<CarDto> featured = carService.getFeaturedCars();
        return ResponseEntity.ok(ApiResponse.success("Featured cars retrieved", featured));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get single car by ID")
    public ResponseEntity<ApiResponse<CarDto>> getCarById(@PathVariable(name = "id") Long id) {
        CarDto car = carService.getCarById(id);
        return ResponseEntity.ok(ApiResponse.success("Car found", car));
    }
}
