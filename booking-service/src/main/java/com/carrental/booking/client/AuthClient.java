package com.carrental.booking.client;

import com.carrental.booking.dto.ExternalModels.UserDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

@FeignClient(name = "auth-service", path = "/internal/users")
public interface AuthClient {

    @GetMapping("/{id}")
    UserDto getUserById(@PathVariable("id") Long id);

    @GetMapping("/by-email")
    UserDto getUserByEmail(@RequestParam("email") String email);

    @GetMapping("/stats")
    Map<String, Long> getUserStats();
}
