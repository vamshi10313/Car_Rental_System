package com.carrental.auth.config;

import feign.RequestInterceptor;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/**
 * Protects /internal/** endpoints with a shared internal secret header and
 * attaches that header to outbound OpenFeign requests.
 */
@Configuration
public class InternalSecurityConfig {

    public static final String INTERNAL_HEADER = "X-Internal-Secret";

    @Value("${app.internal.secret}")
    private String internalSecret;

    @Bean
    public RequestInterceptor internalFeignInterceptor() {
        return template -> template.header(INTERNAL_HEADER, internalSecret);
    }

    @Bean
    public OncePerRequestFilter internalSecretFilter() {
        return new OncePerRequestFilter() {
            @Override
            protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                    throws ServletException, IOException {
                if (request.getRequestURI().startsWith("/internal/")) {
                    String supplied = request.getHeader(INTERNAL_HEADER);
                    if (supplied == null || !MessageDigest.isEqual(
                            internalSecret.getBytes(StandardCharsets.UTF_8),
                            supplied.getBytes(StandardCharsets.UTF_8))) {
                        response.setStatus(HttpStatus.FORBIDDEN.value());
                        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                        response.getWriter().write("{\"success\":false,\"message\":\"Forbidden internal access\",\"data\":null}");
                        return;
                    }
                }
                chain.doFilter(request, response);
            }
        };
    }
}
