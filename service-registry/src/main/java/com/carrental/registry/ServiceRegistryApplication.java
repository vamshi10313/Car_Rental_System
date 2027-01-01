package com.carrental.registry;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

/**
 * Eureka Service Discovery Server (Port 8761).
 * All microservices register here so API Gateway and OpenFeign clients
 * discover services by name (e.g., "auth-service", "fleet-service")
 * instead of hardcoded host/port URLs.
 */
@SpringBootApplication
@EnableEurekaServer
public class ServiceRegistryApplication {

    public static void main(String[] args) {
        SpringApplication.run(ServiceRegistryApplication.class, args);
    }
}
