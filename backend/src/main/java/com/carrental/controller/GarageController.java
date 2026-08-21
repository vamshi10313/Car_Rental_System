package com.carrental.controller;

import com.carrental.dto.ApiResponse;
import com.carrental.dto.CarDto;
import com.carrental.dto.GarageDto;
import com.carrental.service.CarService;
import com.carrental.service.GarageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/garages")
@Tag(name = "Garages & Rental Hubs", description = "Public endpoints to discover car rental shops and view their fleets")
public class GarageController {

    private final GarageService garageService;
    private final CarService carService;

    public GarageController(GarageService garageService, CarService carService) {
        this.garageService = garageService;
        this.carService = carService;
    }

    @Operation(summary = "Get all approved rental garages, optionally filtered by city or search keyword")
    @GetMapping
    public ResponseEntity<ApiResponse<List<GarageDto>>> getAllGarages(
            @RequestParam(name = "city", required = false) String city,
            @RequestParam(name = "search", required = false) String search) {
        List<GarageDto> garages = garageService.getAllApprovedGarages(city, search);
        return ResponseEntity.ok(ApiResponse.success(garages));
    }

    @Operation(summary = "Get list of all distinct cities with approved rental garages")
    @GetMapping("/cities")
    public ResponseEntity<ApiResponse<List<String>>> getAvailableCities() {
        List<String> cities = garageService.getCitiesWithApprovedGarages();
        return ResponseEntity.ok(ApiResponse.success(cities));
    }

    @Operation(summary = "Get garage details by ID")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<GarageDto>> getGarageById(@PathVariable(name = "id") Long id) {
        GarageDto garage = garageService.getGarageById(id);
        return ResponseEntity.ok(ApiResponse.success(garage));
    }

    @Operation(summary = "Get all cars in a specific garage")
    @GetMapping("/{id}/cars")
    public ResponseEntity<ApiResponse<List<CarDto>>> getCarsByGarage(@PathVariable(name = "id") Long id) {
        List<CarDto> cars = carService.getCarsByGarageId(id);
        return ResponseEntity.ok(ApiResponse.success(cars));
    }
}
