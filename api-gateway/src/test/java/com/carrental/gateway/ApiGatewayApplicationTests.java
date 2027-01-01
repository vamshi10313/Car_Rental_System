package com.carrental.gateway;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.reactive.AutoConfigureWebTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.reactive.server.WebTestClient;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {"eureka.client.enabled=false", "spring.cloud.discovery.enabled=false"}
)
@AutoConfigureWebTestClient
class ApiGatewayApplicationTests {

    @Autowired
    private WebTestClient webTestClient;

    @Autowired
    private RouteLocator routeLocator;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Test
    void routeDefinitionsIncludeAllFourMicroservices() {
        List<String> routeIds = new ArrayList<>();
        routeLocator.getRoutes().map(r -> r.getId()).toIterable().forEach(routeIds::add);

        assertThat(routeIds).contains(
                "auth-service-route",
                "booking-availability-route",
                "fleet-service-route",
                "booking-service-route",
                "payment-service-route"
        );
    }

    @Test
    void securityFilterEnforcesJwtAndRolesAndBlocksInternalPaths() {
        // Internal endpoints are always blocked at gateway
        webTestClient.get().uri("/internal/users/1")
                .exchange()
                .expectStatus().isForbidden();

        // Missing token on protected endpoint returns 401
        webTestClient.get().uri("/api/customer/bookings")
                .exchange()
                .expectStatus().isUnauthorized();

        // Customer token rejected from Admin routes with 403
        String customerToken = generateToken("customer@carrental.com", 8L, "ROLE_CUSTOMER");
        webTestClient.get().uri("/api/admin/dashboard")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken)
                .exchange()
                .expectStatus().isForbidden();

        // Admin token strictly isolated: cannot access /api/owner/** or /api/customer/**
        String adminToken = generateToken("admin@carrental.com", 1L, "ROLE_ADMIN");
        webTestClient.get().uri("/api/owner/dashboard")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.get().uri("/api/customer/bookings")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .exchange()
                .expectStatus().isForbidden();

        // Garage Owner strictly isolated: cannot access /api/customer/**
        String ownerToken = generateToken("owner@apexrentals.com", 2L, "ROLE_GARAGE_OWNER");
        webTestClient.get().uri("/api/customer/bookings")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                .exchange()
                .expectStatus().isForbidden();

        // Sensitive actuator routes other than health/info require auth
        webTestClient.get().uri("/actuator/gateway/routes")
                .exchange()
                .expectStatus().isUnauthorized();

        // Public rate limit protects /api/auth/register after 10 calls/min per IP
        for (int i = 0; i < 10; i++) {
            webTestClient.post().uri("/api/auth/register")
                    .exchange()
                    .expectStatus().is5xxServerError(); // no auth-service instance in mock discovery test
        }
        webTestClient.post().uri("/api/auth/register")
                .exchange()
                .expectStatus().isEqualTo(429);
    }

    private String generateToken(String email, Long userId, String role) {
        return Jwts.builder()
                .subject(email)
                .claim("userId", userId)
                .claim("roles", role)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 60_000))
                .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }
}
