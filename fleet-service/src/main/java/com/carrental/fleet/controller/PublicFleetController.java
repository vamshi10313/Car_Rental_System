package com.carrental.fleet.controller;

import com.carrental.fleet.dto.ApiResponse;
import com.carrental.fleet.dto.CarDto;
import com.carrental.fleet.dto.PublicGarageDto;
import com.carrental.fleet.entity.Brand;
import com.carrental.fleet.service.BrandService;
import com.carrental.fleet.service.FleetService;
import com.carrental.fleet.service.GarageService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
public class PublicFleetController {

    private final FleetService fleetService;
    private final GarageService garageService;
    private final BrandService brandService;

    public PublicFleetController(FleetService fleetService, GarageService garageService, BrandService brandService) {
        this.fleetService = fleetService;
        this.garageService = garageService;
        this.brandService = brandService;
    }

    @GetMapping("/api/cars")
    public ResponseEntity<ApiResponse<List<CarDto>>> getCars(
            @RequestParam(name = "city", required = false) String city,
            @RequestParam(name = "garageId", required = false) Long garageId,
            @RequestParam(name = "brand", required = false) String brand,
            @RequestParam(name = "brandId", required = false) Long brandId,
            @RequestParam(name = "carType", required = false) String carType,
            @RequestParam(name = "fuelType", required = false) String fuelType,
            @RequestParam(name = "transmission", required = false) String transmission,
            @RequestParam(name = "minPrice", required = false) BigDecimal minPrice,
            @RequestParam(name = "maxPrice", required = false) BigDecimal maxPrice,
            @RequestParam(name = "seats", required = false) Integer seats,
            @RequestParam(name = "availableOnly", required = false) Boolean availableOnly,
            @RequestParam(name = "fromDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(name = "toDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(name = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(name = "endDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(name = "search", required = false) String search) {

        String effectiveBrand = brand != null ? brand : (brandId != null ? String.valueOf(brandId) : null);
        LocalDate effectiveFrom = fromDate != null ? fromDate : startDate;
        LocalDate effectiveTo = toDate != null ? toDate : endDate;

        List<CarDto> cars = fleetService.getPublicCars(city, garageId, effectiveBrand, carType,
                fuelType, transmission, minPrice, maxPrice, seats, effectiveFrom, effectiveTo, search);
        return ResponseEntity.ok(ApiResponse.success("Cars retrieved successfully", cars));
    }

    @GetMapping("/api/cars/featured")
    public ResponseEntity<ApiResponse<List<CarDto>>> getFeaturedCars(
            @RequestParam(name = "city", required = false) String city) {
        return ResponseEntity.ok(ApiResponse.success("Featured cars retrieved", fleetService.getFeaturedCars(city)));
    }

    @GetMapping("/api/cars/{id}")
    public ResponseEntity<ApiResponse<CarDto>> getCarById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success("Car found", fleetService.getPublicCarById(id)));
    }

    @GetMapping("/api/garages")
    public ResponseEntity<ApiResponse<List<PublicGarageDto>>> getAllGarages(
            @RequestParam(name = "city", required = false) String city,
            @RequestParam(name = "search", required = false) String search) {
        return ResponseEntity.ok(ApiResponse.success(garageService.getAllApprovedGarages(city, search)));
    }

    @GetMapping("/api/garages/cities")
    public ResponseEntity<ApiResponse<List<String>>> getAvailableCities() {
        return ResponseEntity.ok(ApiResponse.success(garageService.getAvailableCities()));
    }

    @GetMapping("/api/garages/{id}")
    public ResponseEntity<ApiResponse<PublicGarageDto>> getGarageById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success(garageService.getPublicGarageById(id)));
    }

    @GetMapping("/api/garages/{id}/cars")
    public ResponseEntity<ApiResponse<List<CarDto>>> getGarageCars(@PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success(fleetService.getCarsByGarage(id)));
    }

    @GetMapping("/api/brands")
    public ResponseEntity<ApiResponse<List<Brand>>> getAllBrands() {
        return ResponseEntity.ok(ApiResponse.success("Brands retrieved successfully", brandService.getAllBrands()));
    }

    @GetMapping("/api/brands/{id}")
    public ResponseEntity<ApiResponse<Brand>> getBrandById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success("Brand retrieved", brandService.getBrandById(id)));
    }
}
