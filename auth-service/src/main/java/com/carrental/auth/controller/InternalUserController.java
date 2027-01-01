package com.carrental.auth.controller;

import com.carrental.auth.dto.UserDto;
import com.carrental.auth.service.AuthService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Internal endpoints called by Fleet Service and Booking Service via OpenFeign.
 * Blocked from public access at the API Gateway.
 */
@RestController
@RequestMapping("/internal/users")
public class InternalUserController {

    private final AuthService authService;

    public InternalUserController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/{id}")
    public UserDto getUserById(@PathVariable("id") Long id) {
        return authService.getUserById(id);
    }

    @GetMapping("/by-email")
    public UserDto getUserByEmail(@RequestParam("email") String email) {
        return authService.getCurrentUser(email);
    }

    @GetMapping("/stats")
    public Map<String, Long> getUserStats() {
        return authService.getUserStats();
    }

    @GetMapping("/auth-status")
    public Map<String, Object> getAuthStatus(@RequestParam("email") String email) {
        return authService.getAuthStatus(email);
    }
}
