package com.carrental.fleet.client;

import com.carrental.fleet.dto.UserDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * Synchronous OpenFeign client for auth-service.
 * Eureka resolves "auth-service" dynamically without hardcoded URLs.
 */
@FeignClient(name = "auth-service", path = "/internal/users")
public interface AuthClient {

    @GetMapping("/{id}")
    UserDto getUserById(@PathVariable("id") Long id);

    @GetMapping("/by-email")
    UserDto getUserByEmail(@RequestParam("email") String email);
}
