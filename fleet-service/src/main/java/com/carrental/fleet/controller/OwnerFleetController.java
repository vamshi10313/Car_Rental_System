package com.carrental.fleet.controller;

import com.carrental.fleet.client.AuthClient;
import com.carrental.fleet.dto.*;
import com.carrental.fleet.exception.ResourceNotFoundException;
import com.carrental.fleet.service.FleetService;
import com.carrental.fleet.service.GarageService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner")
@PreAuthorize("hasAuthority('ROLE_GARAGE_OWNER')")
public class OwnerFleetController {

    private final GarageService garageService;
    private final FleetService fleetService;
    private final AuthClient authClient;

    public OwnerFleetController(GarageService garageService, FleetService fleetService, AuthClient authClient) {
        this.garageService = garageService;
        this.fleetService = fleetService;
        this.authClient = authClient;
    }

    @GetMapping("/garage")
    public ResponseEntity<ApiResponse<GarageDto>> getOwnerGarage(Authentication auth, HttpServletRequest req) {
        return ResponseEntity.ok(ApiResponse.success(garageService.getOwnerGarage(resolveUserId(auth, req))));
    }

    @PostMapping("/garage")
    public ResponseEntity<ApiResponse<GarageDto>> registerGarage(
            Authentication auth, HttpServletRequest req, @Valid @RequestBody GarageRequest request) {
        GarageDto saved = garageService.registerOrUpdateOwnerGarage(resolveUserId(auth, req), auth.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Garage profile saved successfully.", saved));
    }

    @PutMapping("/garage")
    public ResponseEntity<ApiResponse<GarageDto>> updateGarage(
            Authentication auth, HttpServletRequest req, @Valid @RequestBody GarageRequest request) {
        GarageDto saved = garageService.registerOrUpdateOwnerGarage(resolveUserId(auth, req), auth.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Garage profile updated successfully.", saved));
    }

    @GetMapping("/cars")
    public ResponseEntity<ApiResponse<List<CarDto>>> getOwnerCars(
            Authentication auth, HttpServletRequest req,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "available", required = false) Boolean available) {
        return ResponseEntity.ok(ApiResponse.success(fleetService.getOwnerCars(resolveUserId(auth, req), search, available)));
    }

    @GetMapping("/cars/{id}")
    public ResponseEntity<ApiResponse<CarDto>> getOwnerCarById(Authentication auth, HttpServletRequest req, @PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success(fleetService.getOwnerCarById(resolveUserId(auth, req), id)));
    }

    @PostMapping("/cars")
    public ResponseEntity<ApiResponse<CarDto>> addCar(Authentication auth, HttpServletRequest req, @Valid @RequestBody CarDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Car added to garage fleet successfully", fleetService.createCarForOwner(resolveUserId(auth, req), dto)));
    }

    @PutMapping("/cars/{id}")
    public ResponseEntity<ApiResponse<CarDto>> updateCar(
            Authentication auth, HttpServletRequest req, @PathVariable("id") Long id, @Valid @RequestBody CarDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Car updated successfully", fleetService.updateCarForOwner(resolveUserId(auth, req), id, dto)));
    }

    @PatchMapping("/cars/{id}/toggle-status")
    public ResponseEntity<ApiResponse<CarDto>> toggleCarStatus(Authentication auth, HttpServletRequest req, @PathVariable("id") Long id) {
        CarDto updated = fleetService.toggleCarAvailabilityForOwner(resolveUserId(auth, req), id);
        return ResponseEntity.ok(ApiResponse.success("Vehicle status toggled", updated));
    }

    @DeleteMapping("/cars/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCar(Authentication auth, HttpServletRequest req, @PathVariable("id") Long id) {
        fleetService.deleteCarForOwner(resolveUserId(auth, req), id);
        return ResponseEntity.ok(ApiResponse.success("Car removed/deactivated from fleet successfully", null));
    }

    private Long resolveUserId(Authentication auth, HttpServletRequest req) {
        Object attr = req.getAttribute("jwtUserId");
        if (attr instanceof Long id) return id;
        UserDto user = authClient.getUserByEmail(auth.getName());
        if (user == null || user.getId() == null) {
            throw new ResourceNotFoundException("Owner account not found");
        }
        return user.getId();
    }
}
