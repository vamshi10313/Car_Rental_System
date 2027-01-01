package com.carrental.fleet.controller;

import com.carrental.fleet.dto.*;
import com.carrental.fleet.entity.Brand;
import com.carrental.fleet.entity.City;
import com.carrental.fleet.entity.Garage;
import com.carrental.fleet.service.BrandService;
import com.carrental.fleet.service.CityService;
import com.carrental.fleet.service.FleetService;
import com.carrental.fleet.service.GarageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminFleetController {

    private final GarageService garageService;
    private final FleetService fleetService;
    private final BrandService brandService;
    private final CityService cityService;

    public AdminFleetController(GarageService garageService,
            FleetService fleetService,
            BrandService brandService,
            CityService cityService) {
        this.garageService = garageService;
        this.fleetService = fleetService;
        this.brandService = brandService;
        this.cityService = cityService;
    }

    // --- Garage Approvals & Suspension (With Reason) ---

    @GetMapping("/garages")
    public ResponseEntity<ApiResponse<PageResponse<GarageDto>>> getAllGarages(
            @RequestParam(name = "status", required = false) Garage.GarageStatus status,
            @RequestParam(name = "city", required = false) String city,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Garages retrieved",
                garageService.getAdminGarages(status, city, search, page, size)));
    }

    @PutMapping("/garages/{id}/status")
    public ResponseEntity<ApiResponse<GarageDto>> updateGarageStatus(
            @PathVariable("id") Long id,
            @RequestParam("status") Garage.GarageStatus status,
            @RequestParam(name = "reason", required = false) String reasonParam,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null && body.get("reason") != null ? body.get("reason") : reasonParam;
        return ResponseEntity.ok(ApiResponse.success("Garage status updated to " + status,
                garageService.updateGarageStatus(id, status, reason)));
    }

    // --- Car Oversight & Moderation (Read + Moderate/Remove Only; Owners Price &
    // Edit) ---

    @GetMapping("/cars")
    public ResponseEntity<ApiResponse<PageResponse<CarDto>>> getAllCarsForAdmin(
            @RequestParam(name = "city", required = false) String city,
            @RequestParam(name = "garageId", required = false) Long garageId,
            @RequestParam(name = "garageStatus", required = false) Garage.GarageStatus garageStatus,
            @RequestParam(name = "removedByAdmin", required = false) Boolean removedByAdmin,
            @RequestParam(name = "available", required = false) Boolean available,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Fleet oversight retrieved",
                fleetService.getAdminCars(city, garageId, garageStatus, removedByAdmin, available, search, page,
                        size)));
    }

    @PatchMapping("/cars/{id}/toggle-status")
    public ResponseEntity<ApiResponse<CarDto>> toggleCarModeration(
            @PathVariable("id") Long id,
            @RequestParam(name = "remove", defaultValue = "true") boolean remove,
            @RequestParam(name = "reason", required = false) String reasonParam,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null && body.get("reason") != null ? body.get("reason") : reasonParam;
        CarDto updated = fleetService.moderateCarAdmin(id, remove, reason);
        return ResponseEntity.ok(ApiResponse.success(
                remove ? "Vehicle removed from listings" : "Vehicle restored to listings", updated));
    }

    @DeleteMapping("/cars/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCar(
            @PathVariable("id") Long id,
            @RequestParam(name = "reason", required = false) String reason) {
        fleetService.deleteCarForAdmin(id, reason);
        return ResponseEntity.ok(ApiResponse.success("Car removed successfully", null));
    }

    // --- Brand Management ---

    @GetMapping("/brands")
    public ResponseEntity<ApiResponse<PageResponse<Brand>>> getAdminBrands(
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "12") int size) {
        return ResponseEntity.ok(ApiResponse.success("Brands retrieved",
                brandService.getAdminBrands(search, page, size)));
    }

    @PostMapping("/brands")
    public ResponseEntity<ApiResponse<Brand>> createBrand(@Valid @RequestBody Brand brand) {
        return new ResponseEntity<>(ApiResponse.success("Brand created successfully", brandService.createBrand(brand)),
                HttpStatus.CREATED);
    }

    @PutMapping("/brands/{id}")
    public ResponseEntity<ApiResponse<Brand>> updateBrand(@PathVariable("id") Long id,
            @Valid @RequestBody Brand brand) {
        return ResponseEntity
                .ok(ApiResponse.success("Brand updated successfully", brandService.updateBrand(id, brand)));
    }

    @DeleteMapping("/brands/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteBrand(@PathVariable("id") Long id) {
        brandService.deleteBrand(id);
        return ResponseEntity.ok(ApiResponse.success("Brand deleted successfully", null));
    }

    // --- City Management ---

    @GetMapping("/cities")
    public ResponseEntity<ApiResponse<PageResponse<City>>> getAdminCities(
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "active", required = false) Boolean active,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Cities retrieved",
                cityService.getAdminCities(search, active, page, size)));
    }

    @PostMapping("/cities")
    public ResponseEntity<ApiResponse<City>> createCity(@Valid @RequestBody City city) {
        return new ResponseEntity<>(ApiResponse.success("City added successfully", cityService.createCity(city)), HttpStatus.CREATED);
    }

    @PutMapping("/cities/{id}")
    public ResponseEntity<ApiResponse<City>> updateCity(@PathVariable("id") Long id, @Valid @RequestBody City city) {
        return ResponseEntity.ok(ApiResponse.success("City updated successfully", cityService.updateCity(id, city)));
    }

    @PatchMapping("/cities/{id}/toggle")
    public ResponseEntity<ApiResponse<City>> toggleCity(@PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success("City status toggled", cityService.toggleCityActive(id)));
    }

    @DeleteMapping("/cities/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCity(@PathVariable("id") Long id) {
        cityService.deleteCity(id);
        return ResponseEntity.ok(ApiResponse.success("City deleted successfully", null));
    }
}
