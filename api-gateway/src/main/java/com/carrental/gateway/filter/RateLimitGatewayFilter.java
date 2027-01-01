package com.carrental.gateway.filter;

import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Lightweight per-IP rate limiter for sensitive authentication and availability endpoints
 * to mitigate brute-force login, spam registration, and enumeration abuse.
 */
@Component
public class RateLimitGatewayFilter implements WebFilter, Ordered {

    private static final long WINDOW_MS = 60_000L;
    private static final int MAX_TRACKED_BUCKETS = 10_000;

    private static class WindowCounter {
        long windowStart;
        final AtomicInteger count = new AtomicInteger(0);

        WindowCounter(long windowStart) {
            this.windowStart = windowStart;
        }
    }

    private final Map<String, WindowCounter> buckets = new ConcurrentHashMap<>();

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        if (!HttpMethod.POST.equals(request.getMethod())) {
            return chain.filter(exchange);
        }

        String path = request.getURI().getPath();
        int limit = limitForPath(path);
        if (limit <= 0) {
            return chain.filter(exchange);
        }

        String ip = resolveClientIp(request);
        String key = ip + ":" + path;
        long now = System.currentTimeMillis();

        if (buckets.size() > MAX_TRACKED_BUCKETS) {
            buckets.entrySet().removeIf(e -> now - e.getValue().windowStart > WINDOW_MS);
        }

        WindowCounter counter = buckets.computeIfAbsent(key, k -> new WindowCounter(now));
        synchronized (counter) {
            if (now - counter.windowStart >= WINDOW_MS) {
                counter.windowStart = now;
                counter.count.set(0);
            }
            if (counter.count.incrementAndGet() > limit) {
                return tooManyRequests(exchange.getResponse());
            }
        }

        return chain.filter(exchange);
    }

    private int limitForPath(String path) {
        if ("/api/auth/login".equals(path)) return 15;
        if ("/api/auth/register".equals(path)) return 10;
        if ("/api/customer/cars/check-availability".equals(path)) return 60;
        return 0;
    }

    private String resolveClientIp(ServerHttpRequest request) {
        String forwarded = request.getHeaders().getFirst("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddress() != null && request.getRemoteAddress().getAddress() != null
                ? request.getRemoteAddress().getAddress().getHostAddress()
                : "unknown";
    }

    private Mono<Void> tooManyRequests(ServerHttpResponse response) {
        response.setStatusCode(HttpStatus.TOO_MANY_REQUESTS);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        response.getHeaders().set("Retry-After", "60");
        String body = "{\"success\":false,\"message\":\"Too many requests. Please wait a minute and try again.\",\"data\":null}";
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -20;
    }
}
