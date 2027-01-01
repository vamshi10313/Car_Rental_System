package com.carrental.gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import org.springframework.web.util.UriComponentsBuilder;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/**
 * Gateway Security WebFilter executed before routing on every incoming request.
 * Flow:
 * 1. Allow CORS preflight (OPTIONS) and public endpoints (/api/auth/login, GET /api/cars, etc.).
 * 2. Block any external calls to /internal/** (reserved strictly for service-to-service OpenFeign calls).
 * 3. For protected routes, extract and verify the Bearer JWT using the shared secret key.
 * 4. Enforce strict role checks (/api/admin/** -> ROLE_ADMIN, /api/owner/** -> ROLE_GARAGE_OWNER, /api/customer/** -> ROLE_CUSTOMER).
 * 5. Forward the Authorization header (plus verified user metadata headers) to downstream microservices.
 */
@Component
public class JwtAuthenticationGatewayFilter implements WebFilter, Ordered {

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.internal.secret}")
    private String internalSecret;

    private final WebClient.Builder webClientBuilder;
    private final DiscoveryClient discoveryClient;

    public JwtAuthenticationGatewayFilter(
            WebClient.Builder webClientBuilder,
            @Autowired(required = false) DiscoveryClient discoveryClient) {
        this.webClientBuilder = webClientBuilder;
        this.discoveryClient = discoveryClient;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        HttpMethod method = request.getMethod();

        if (HttpMethod.OPTIONS.equals(method)) {
            return chain.filter(exchange);
        }

        // External clients must never call internal OpenFeign endpoints directly
        if (path.startsWith("/internal/")) {
            return reject(exchange.getResponse(), HttpStatus.FORBIDDEN, "Access to internal endpoints is forbidden");
        }

        if (isPublicEndpoint(path, method)) {
            ServerHttpRequest sanitized = request.mutate()
                    .headers(h -> {
                        h.remove("X-Auth-User-Email");
                        h.remove("X-Auth-User-Id");
                        h.remove("X-Auth-User-Role");
                    })
                    .build();
            return chain.filter(exchange.mutate().request(sanitized).build());
        }

        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (!StringUtils.hasText(authHeader) || !authHeader.startsWith("Bearer ")) {
            return reject(exchange.getResponse(), HttpStatus.UNAUTHORIZED, "Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        Claims claims;
        try {
            SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
            claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
        } catch (Exception ex) {
            return reject(exchange.getResponse(), HttpStatus.UNAUTHORIZED, "Invalid or expired JWT token");
        }

        String roles = claims.get("roles", String.class);
        if (roles == null) roles = "";

        if (path.startsWith("/api/admin/") && !roles.contains("ROLE_ADMIN")) {
            return reject(exchange.getResponse(), HttpStatus.FORBIDDEN, "Admin privileges required");
        }
        if (path.startsWith("/api/owner/") && !roles.contains("ROLE_GARAGE_OWNER")) {
            return reject(exchange.getResponse(), HttpStatus.FORBIDDEN, "Garage owner privileges required");
        }
        if (path.startsWith("/api/customer/") && !roles.contains("ROLE_CUSTOMER")) {
            return reject(exchange.getResponse(), HttpStatus.FORBIDDEN, "Customer privileges required");
        }

        Object userId = claims.get("userId");
        String subjectEmail = claims.getSubject() != null ? claims.getSubject() : "";
        Integer jwtTokenVersion = parseTokenVersion(claims.get("tokenVersion"));
        String finalRoles = roles;
        ServerHttpRequest mutatedRequest = request.mutate()
                .headers(h -> {
                    h.set("X-Auth-User-Email", subjectEmail);
                    h.set("X-Auth-User-Id", userId != null ? String.valueOf(userId) : "");
                    h.set("X-Auth-User-Role", finalRoles);
                })
                .build();

        ServerWebExchange mutatedExchange = exchange.mutate().request(mutatedRequest).build();

        if (StringUtils.hasText(subjectEmail) && hasAuthServiceInstance()) {
            String url = UriComponentsBuilder.fromHttpUrl("http://auth-service/internal/users/auth-status")
                    .queryParam("email", subjectEmail)
                    .toUriString();
            return webClientBuilder.build()
                    .get()
                    .uri(url)
                    .header("X-Internal-Secret", internalSecret)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .timeout(Duration.ofSeconds(3))
                    .flatMap(status -> {
                        boolean exists = Boolean.TRUE.equals(status.get("exists"));
                        boolean blocked = Boolean.TRUE.equals(status.get("blocked"));
                        if (!exists) {
                            return reject(exchange.getResponse(), HttpStatus.UNAUTHORIZED, "Account no longer exists");
                        }
                        if (blocked) {
                            return reject(exchange.getResponse(), HttpStatus.FORBIDDEN, "Your account has been suspended by an administrator");
                        }
                        Object currentVersionObj = status.get("tokenVersion");
                        int currentVersion = currentVersionObj instanceof Number n ? n.intValue() : 0;
                        if (jwtTokenVersion == null || !jwtTokenVersion.equals(currentVersion)) {
                            return reject(exchange.getResponse(), HttpStatus.UNAUTHORIZED, "Session expired or logged out. Please sign in again.");
                        }
                        return chain.filter(mutatedExchange);
                    })
                    .onErrorResume(ex -> reject(exchange.getResponse(), HttpStatus.SERVICE_UNAVAILABLE, "Authentication verification unavailable"));
        }

        return chain.filter(mutatedExchange);
    }

    private boolean hasAuthServiceInstance() {
        return discoveryClient != null && !discoveryClient.getInstances("auth-service").isEmpty();
    }

    private Integer parseTokenVersion(Object claim) {
        return claim instanceof Number n ? n.intValue() : null;
    }

    private boolean isPublicEndpoint(String path, HttpMethod method) {
        if (path.equals("/actuator/health") || path.equals("/actuator/info")) return true;
        if (path.equals("/api/auth/login") || path.equals("/api/auth/register") || path.equals("/api/auth/ping")) {
            return true;
        }
        if (HttpMethod.GET.equals(method) && (
                path.startsWith("/api/cars")
                || path.startsWith("/api/brands")
                || path.startsWith("/api/garages")
                || path.startsWith("/api/public/reviews"))) {
            return true;
        }
        return HttpMethod.POST.equals(method) && path.equals("/api/customer/cars/check-availability");
    }

    private Mono<Void> reject(ServerHttpResponse response, HttpStatus status, String message) {
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String body = "{\"success\":false,\"message\":\"" + message.replace("\"", "'") + "\",\"data\":null}";
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -10;
    }
}
