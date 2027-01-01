package com.carrental.fleet.controller;

import com.carrental.fleet.dto.CarDto;
import com.carrental.fleet.dto.GarageDto;
import com.carrental.fleet.service.FleetService;
import com.carrental.fleet.service.GarageService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Internal OpenFeign endpoints consumed by booking-service and auth-service.
 */
@RestController
@RequestMapping("/internal")
public class InternalFleetController {

    private final FleetService fleetService;
    private final GarageService garageService;

    public InternalFleetController(FleetService fleetService, GarageService garageService) {
        this.fleetService = fleetService;
        this.garageService = garageService;
    }

    @GetMapping("/cars/{id}")
    public CarDto getCarById(@PathVariable("id") Long id) {
        return fleetService.getCarByIdInternal(id);
    }

    @GetMapping("/cars/recommended")
    public List<CarDto> getRecommendedCars() {
        return fleetService.getFeaturedCars();
    }

    @GetMapping("/cars/owner/{ownerId}")
    public List<CarDto> getOwnerCars(@PathVariable("ownerId") Long ownerId) {
        return fleetService.getOwnerCars(ownerId, null, null);
    }

    @GetMapping("/garages/{id}")
    public GarageDto getGarageById(@PathVariable("id") Long id) {
        return garageService.getGarageByIdInternal(id);
    }

    @GetMapping("/garages/owner/{ownerId}")
    public GarageDto getOwnerGarage(@PathVariable("ownerId") Long ownerId) {
        return garageService.getOwnerGarage(ownerId);
    }

    @PutMapping("/garages/owner/{ownerId}/blocked")
    public void setOwnerBlocked(@PathVariable("ownerId") Long ownerId, @RequestParam("blocked") boolean blocked) {
        garageService.setOwnerBlocked(ownerId, blocked);
    }

    @GetMapping("/favorites/user/{userId}")
    public List<CarDto> getFavoritesForUser(@PathVariable("userId") Long userId) {
        return fleetService.getFavorites(userId);
    }

    @GetMapping("/favorites/user/{userId}/count")
    public Long getFavoriteCount(@PathVariable("userId") Long userId) {
        return fleetService.getFavoriteCount(userId);
    }

    @GetMapping("/fleet/stats")
    public Map<String, Object> getFleetStats() {
        return fleetService.getFleetStats();
    }
}
