package com.carrental.auth.controller;

import com.carrental.auth.dto.ApiResponse;
import com.carrental.auth.dto.UserDto;
import com.carrental.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/profile")
public class ProfileController {

    private final AuthService authService;

    public ProfileController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<UserDto>> getProfile(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(authService.getCurrentUser(authentication.getName())));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<UserDto>> updateProfile(
            Authentication authentication,
            @Valid @RequestBody UserDto updateDto) {
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", authService.updateProfile(authentication.getName(), updateDto)));
    }
}
