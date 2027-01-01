package com.carrental.booking.client;

import com.carrental.booking.dto.ExternalModels.CarDto;
import com.carrental.booking.dto.ExternalModels.GarageDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import java.util.Map;

@FeignClient(name = "fleet-service", path = "/internal")
public interface FleetClient {

    @GetMapping("/cars/{id}")
    CarDto getCarById(@PathVariable("id") Long id);

    @GetMapping("/cars/recommended")
    List<CarDto> getRecommendedCars();

    @GetMapping("/cars/owner/{ownerId}")
    List<CarDto> getOwnerCars(@PathVariable("ownerId") Long ownerId);

    @GetMapping("/garages/{id}")
    GarageDto getGarageById(@PathVariable("id") Long id);

    @GetMapping("/garages/owner/{ownerId}")
    GarageDto getOwnerGarage(@PathVariable("ownerId") Long ownerId);

    @GetMapping("/favorites/user/{userId}")
    List<CarDto> getFavoritesForUser(@PathVariable("userId") Long userId);

    @GetMapping("/favorites/user/{userId}/count")
    Long getFavoriteCount(@PathVariable("userId") Long userId);

    @GetMapping("/fleet/stats")
    Map<String, Object> getFleetStats();
}
