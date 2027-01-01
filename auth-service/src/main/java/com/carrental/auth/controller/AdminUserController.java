package com.carrental.auth.controller;

import com.carrental.auth.dto.ApiResponse;
import com.carrental.auth.dto.PageResponse;
import com.carrental.auth.dto.UserDto;
import com.carrental.auth.entity.User;
import com.carrental.auth.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminUserController {

    private final AuthService authService;

    public AdminUserController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<UserDto>>> getAllUsers(
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "role", required = false) User.Role role,
            @RequestParam(name = "blocked", required = false) Boolean blocked,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Users retrieved",
                authService.getAdminUsers(search, role, blocked, page, size)));
    }

    @PatchMapping("/{id}/block")
    public ResponseEntity<ApiResponse<UserDto>> blockUser(
            @PathVariable("id") Long id,
            @RequestBody(required = false) Map<String, String> body,
            @RequestParam(name = "reason", required = false) String reasonParam,
            Authentication authentication) {
        String reason = body != null && body.get("reason") != null ? body.get("reason") : reasonParam;
        return ResponseEntity.ok(ApiResponse.success("User account blocked",
                authService.setUserBlocked(id, true, reason, authentication.getName())));
    }

    @PatchMapping("/{id}/unblock")
    public ResponseEntity<ApiResponse<UserDto>> unblockUser(
            @PathVariable("id") Long id,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("User account unblocked",
                authService.setUserBlocked(id, false, null, authentication.getName())));
    }
}
