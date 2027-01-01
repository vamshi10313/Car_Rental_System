package com.carrental.gateway;

import com.carrental.gateway.filter.JwtAuthenticationGatewayFilter;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.cloud.client.DefaultServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.reactive.function.client.ClientResponse;
import org.springframework.web.reactive.function.client.ExchangeFunction;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class JwtAuthenticationGatewayFilterTest {

    private static final String JWT_SECRET = "9a6747f3b584d41e7f3b89b4187063d8d6ff84ff85eb3d1be6c14101e4a5d898";
    private DiscoveryClient discoveryClient;

    @BeforeEach
    void setup() {
        discoveryClient = mock(DiscoveryClient.class);
        when(discoveryClient.getInstances("auth-service"))
                .thenReturn(List.of(new DefaultServiceInstance("auth-1", "auth-service", "localhost", 8081, false)));
    }

    private JwtAuthenticationGatewayFilter filterWithAuthStatusJson(String jsonResponse) {
        ExchangeFunction exchangeFunction = request -> Mono.just(
                ClientResponse.create(HttpStatus.OK)
                        .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                        .body(jsonResponse)
                        .build()
        );
        WebClient.Builder builder = WebClient.builder().exchangeFunction(exchangeFunction);
        JwtAuthenticationGatewayFilter filter = new JwtAuthenticationGatewayFilter(builder, discoveryClient);
        ReflectionTestUtils.setField(filter, "jwtSecret", JWT_SECRET);
        ReflectionTestUtils.setField(filter, "internalSecret", "internal-secret");
        return filter;
    }

    private String jwt(String email, Long userId, String role, int tokenVersion, long ttlMs) {
        return Jwts.builder()
                .subject(email)
                .claim("userId", userId)
                .claim("roles", role)
                .claim("tokenVersion", tokenVersion)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + ttlMs))
                .signWith(Keys.hmacShaKeyFor(JWT_SECRET.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }

    @Test
    void activeMatchingTokenVersionPassesAndInjectsIdentityHeaders() {
        var filter = filterWithAuthStatusJson("{\"exists\":true,\"blocked\":false,\"tokenVersion\":2}");
        String token = jwt("cust@carrental.com", 8L, "ROLE_CUSTOMER", 2, 60_000);
        var exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/customer/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
        );
        AtomicBoolean forwarded = new AtomicBoolean(false);
        WebFilterChain chain = ex -> {
            forwarded.set(true);
            assertThat(ex.getRequest().getHeaders().getFirst("X-Auth-User-Email")).isEqualTo("cust@carrental.com");
            assertThat(ex.getRequest().getHeaders().getFirst("X-Auth-User-Id")).isEqualTo("8");
            assertThat(ex.getRequest().getHeaders().getFirst("X-Auth-User-Role")).isEqualTo("ROLE_CUSTOMER");
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();
        assertThat(forwarded.get()).isTrue();
    }

    @Test
    void revokedTokenVersionReturnsUnauthorized() {
        var filter = filterWithAuthStatusJson("{\"exists\":true,\"blocked\":false,\"tokenVersion\":3}");
        String staleToken = jwt("cust@carrental.com", 8L, "ROLE_CUSTOMER", 2, 60_000);
        var exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/customer/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + staleToken)
        );
        filter.filter(exchange, ex -> Mono.empty()).block();
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void blockedAccountReturnsForbidden() {
        var filter = filterWithAuthStatusJson("{\"exists\":true,\"blocked\":true,\"tokenVersion\":0}");
        String token = jwt("cust@carrental.com", 8L, "ROLE_CUSTOMER", 0, 60_000);
        var exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/customer/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
        );
        filter.filter(exchange, ex -> Mono.empty()).block();
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    void expiredAndTamperedTokensReturnUnauthorized() {
        var filter = filterWithAuthStatusJson("{\"exists\":true,\"blocked\":false,\"tokenVersion\":0}");

        String expired = jwt("cust@carrental.com", 8L, "ROLE_CUSTOMER", 0, -5_000);
        var expiredEx = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/customer/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + expired)
        );
        filter.filter(expiredEx, ex -> Mono.empty()).block();
        assertThat(expiredEx.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);

        String tampered = jwt("cust@carrental.com", 8L, "ROLE_CUSTOMER", 0, 60_000) + "tamper";
        var tamperedEx = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/customer/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tampered)
        );
        filter.filter(tamperedEx, ex -> Mono.empty()).block();
        assertThat(tamperedEx.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }
}
