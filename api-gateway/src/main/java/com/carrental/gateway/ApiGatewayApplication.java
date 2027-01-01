package com.carrental.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * API Gateway (Port 8080).
 * Acts as the single entry point for the React frontend.
 * Handles CORS, blocks external access to /internal/** endpoints,
 * validates JWT tokens, enforces role-based route rules,
 * and forwards requests to downstream microservices via Eureka ("lb://service-name").
 */
@SpringBootApplication
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}
