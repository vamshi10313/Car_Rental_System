package com.carrental.auth.service;

import com.carrental.auth.client.FleetClient;
import com.carrental.auth.config.JwtTokenProvider;
import com.carrental.auth.dto.*;
import com.carrental.auth.entity.User;
import com.carrental.auth.exception.BadRequestException;
import com.carrental.auth.exception.ResourceNotFoundException;
import com.carrental.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final FleetClient fleetClient;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtTokenProvider jwtTokenProvider,
                       FleetClient fleetClient) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.fleetClient = fleetClient;
    }

    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().toLowerCase(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        if (Boolean.TRUE.equals(user.getBlocked())) {
            throw new BadRequestException("Your account has been blocked by an administrator.");
        }

        String token = jwtTokenProvider.generateToken(user);
        return new AuthResponse(token, UserDto.fromEntity(user));
    }

    @Transactional
    public void logout(String email) {
        if (email == null) return;
        userRepository.findByEmail(email.trim().toLowerCase()).ifPresent(user -> {
            int nextVersion = (user.getTokenVersion() != null ? user.getTokenVersion() : 0) + 1;
            user.setTokenVersion(nextVersion);
            userRepository.save(user);
        });
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists");
        }

        // Prevent self-registration as ADMIN for security
        User.Role assignedRole = (request.getRole() == User.Role.ROLE_GARAGE_OWNER)
                ? User.Role.ROLE_GARAGE_OWNER
                : User.Role.ROLE_CUSTOMER;

        User user = new User(
                null,
                request.getName().trim(),
                normalizedEmail,
                passwordEncoder.encode(request.getPassword()),
                request.getPhone(),
                request.getAddress(),
                assignedRole
        );

        User saved = userRepository.save(user);
        String token = jwtTokenProvider.generateToken(saved);
        return new AuthResponse(token, UserDto.fromEntity(saved));
    }

    public UserDto getCurrentUser(String email) {
        String normalized = email == null ? "" : email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalized)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return UserDto.fromEntity(user);
    }

    @Transactional
    public UserDto updateProfile(String email, UserDto updateDto) {
        String normalized = email == null ? "" : email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalized)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        UserDto.applyProfileUpdates(user, updateDto);
        return UserDto.fromEntity(userRepository.save(user));
    }

    public PageResponse<UserDto> getAdminUsers(String search, User.Role role, Boolean blocked, int page, int size) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        int safePage = Math.max(0, page);
        int safeSize = Math.min(100, Math.max(1, size));
        Page<User> result = userRepository.searchAdminUsers(cleanSearch, role, blocked, PageRequest.of(safePage, safeSize));
        List<UserDto> content = result.getContent().stream().map(UserDto::fromEntity).collect(Collectors.toList());
        return new PageResponse<>(content, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional
    public UserDto setUserBlocked(Long id, boolean blocked, String reason, String adminEmail) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        if (user.getEmail().equalsIgnoreCase(adminEmail)) {
            throw new BadRequestException("Administrators cannot block their own account");
        }
        if (user.getRole() == User.Role.ROLE_ADMIN) {
            throw new BadRequestException("Administrator accounts cannot be blocked");
        }
        if (blocked && (reason == null || reason.trim().isEmpty())) {
            throw new BadRequestException("A block reason is required");
        }

        user.setBlocked(blocked);
        user.setBlockReason(blocked ? reason.trim() : null);
        // Bump tokenVersion immediately so existing JWTs issued prior to block become invalid
        user.setTokenVersion((user.getTokenVersion() != null ? user.getTokenVersion() : 0) + 1);
        User saved = userRepository.save(user);

        if (saved.getRole() == User.Role.ROLE_GARAGE_OWNER) {
            try {
                fleetClient.setOwnerBlocked(saved.getId(), blocked);
            } catch (Exception ex) {
                log.warn("Could not sync owner blocked status ({}) to fleet-service for owner {}: {}",
                        blocked, saved.getId(), ex.getMessage());
            }
        }
        return UserDto.fromEntity(saved);
    }

    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return UserDto.fromEntity(user);
    }

    public Map<String, Object> getAuthStatus(String email) {
        String normalized = email == null ? "" : email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalized).orElse(null);
        if (user == null) {
            return Map.of("exists", false, "blocked", true, "tokenVersion", -1);
        }
        return Map.of(
                "exists", true,
                "blocked", Boolean.TRUE.equals(user.getBlocked()),
                "tokenVersion", user.getTokenVersion() != null ? user.getTokenVersion() : 0,
                "role", user.getRole().name()
        );
    }

    public Map<String, Long> getUserStats() {
        return Map.of(
                "totalUsers", userRepository.count(),
                "totalOwners", userRepository.countByRole(User.Role.ROLE_GARAGE_OWNER),
                "totalCustomers", userRepository.countByRole(User.Role.ROLE_CUSTOMER)
        );
    }
}
