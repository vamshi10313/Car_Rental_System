package com.carrental.fleet.controller;

import com.carrental.fleet.client.AuthClient;
import com.carrental.fleet.dto.ApiResponse;
import com.carrental.fleet.dto.CarDto;
import com.carrental.fleet.dto.UserDto;
import com.carrental.fleet.exception.ResourceNotFoundException;
import com.carrental.fleet.service.FleetService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/favorites")
@PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
public class CustomerFavoriteController {

    private final FleetService fleetService;
    private final AuthClient authClient;

    public CustomerFavoriteController(FleetService fleetService, AuthClient authClient) {
        this.fleetService = fleetService;
        this.authClient = authClient;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CarDto>>> getFavorites(Authentication auth, HttpServletRequest req) {
        return ResponseEntity.ok(ApiResponse.success(fleetService.getFavorites(resolveUserId(auth, req))));
    }

    @PostMapping("/{carId}")
    public ResponseEntity<ApiResponse<Void>> addFavorite(Authentication auth, HttpServletRequest req,
            @PathVariable("carId") Long carId) {
        fleetService.addFavorite(resolveUserId(auth, req), carId);
        return ResponseEntity.ok(ApiResponse.success("Vehicle added to favorites.", null));
    }

    @DeleteMapping("/{carId}")
    public ResponseEntity<ApiResponse<Void>> removeFavorite(Authentication auth, HttpServletRequest req,
            @PathVariable("carId") Long carId) {
        fleetService.removeFavorite(resolveUserId(auth, req), carId);
        return ResponseEntity.ok(ApiResponse.success("Vehicle removed from favorites.", null));
    }

    private Long resolveUserId(Authentication auth, HttpServletRequest req) {
        Object attr = req.getAttribute("jwtUserId");
        if (attr instanceof Long id)
            return id;
        UserDto user = authClient.getUserByEmail(auth.getName());
        if (user == null || user.getId() == null) {
            throw new ResourceNotFoundException("User not found");
        }
        return user.getId();
    }
}
