package com.carrental.payment;

import com.carrental.payment.client.BookingClient;
import com.carrental.payment.dto.PaymentDtos.BookingSummary;
import com.carrental.payment.dto.PaymentDtos.PaymentRequest;
import com.carrental.payment.repository.PaymentRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"eureka.client.enabled=false", "spring.cloud.discovery.enabled=false"})
@ActiveProfiles("h2")
@AutoConfigureMockMvc
class PaymentServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @MockBean
    private BookingClient bookingClient;

    @Test
    void processAdminOversightRefundAndSecurityWork() throws Exception {
        String custToken = token("customer@carrental.com", 8L, "ROLE_CUSTOMER");
        String ownerToken = token("owner@apexrentals.com", 2L, "ROLE_GARAGE_OWNER");
        String adminToken = token("admin@carrental.com", 1L, "ROLE_ADMIN");

        // Internal endpoints require X-Internal-Secret
        mockMvc.perform(post("/internal/payments/refund/1"))
                .andExpect(status().isForbidden());

        PaymentRequest req = new PaymentRequest();
        req.setBookingId(501L);
        req.setUserId(8L);
        req.setAmount(new BigDecimal("450.00"));

        BookingSummary summary = new BookingSummary();
        summary.setId(501L);
        summary.setUserId(8L);
        summary.setTotalPrice(new BigDecimal("450.00"));
        summary.setStatus("APPROVED");
        summary.setPaymentStatus("PENDING");
        org.mockito.Mockito.when(bookingClient.getBookingById(501L)).thenReturn(summary);

        // Admin & Garage Owner cannot pay as a customer
        mockMvc.perform(post("/api/payments/process")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/payments/process")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());

        // Another customer cannot pay someone else's booking (IDOR) & wrong amount is rejected
        String otherCustToken = token("other@example.com", 99L, "ROLE_CUSTOMER");
        mockMvc.perform(post("/api/payments/process")
                        .header("Authorization", "Bearer " + otherCustToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());

        PaymentRequest tampered = new PaymentRequest();
        tampered.setBookingId(501L);
        tampered.setAmount(new BigDecimal("1.00"));
        mockMvc.perform(post("/api/payments/process")
                        .header("Authorization", "Bearer " + custToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(tampered)))
                .andExpect(status().isBadRequest());

        // Customer pays successfully
        mockMvc.perform(post("/api/payments/process")
                        .header("Authorization", "Bearer " + custToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PAID"));

        verify(bookingClient).syncPaymentStatus(501L, "PAID");

        // Another user cannot view this payment
        String otherToken = token("other@example.com", 99L, "ROLE_CUSTOMER");
        mockMvc.perform(get("/api/payments/booking/501")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());

        // Customer & Owner cannot access Admin payments or direct refund endpoint
        mockMvc.perform(get("/api/admin/payments")
                        .header("Authorization", "Bearer " + custToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/payments/refund/501")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isForbidden());

        // Admin views paginated payments & stats, then issues refund with reason
        mockMvc.perform(get("/api/admin/payments?page=0&size=10")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(org.hamcrest.Matchers.greaterThanOrEqualTo(30)));

        mockMvc.perform(get("/api/admin/payments/stats")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.platformCommission15").exists());

        mockMvc.perform(post("/api/admin/payments/refund/501")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Customer dispute resolved\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("REFUNDED"))
                .andExpect(jsonPath("$.data.refundReason").value("Customer dispute resolved"));

        assertThat(paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(501L).orElseThrow().getStatus().name())
                .isEqualTo("REFUNDED");
    }

    @Test
    void failedAttemptPersistsAndRetrySucceedsWithAuditTrail() throws Exception {
        String custToken = token("customer@carrental.com", 8L, "ROLE_CUSTOMER");

        BookingSummary summary = new BookingSummary();
        summary.setId(502L);
        summary.setUserId(8L);
        summary.setTotalPrice(new BigDecimal("300.00"));
        summary.setStatus("APPROVED");
        summary.setPaymentStatus("PENDING");
        org.mockito.Mockito.when(bookingClient.getBookingById(502L)).thenReturn(summary);

        PaymentRequest failReq = new PaymentRequest();
        failReq.setBookingId(502L);
        failReq.setAmount(new BigDecimal("300.00"));
        failReq.setSimulateFailure(true);

        mockMvc.perform(post("/api/payments/process")
                        .header("Authorization", "Bearer " + custToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(failReq)))
                .andExpect(status().isBadRequest());

        // Failed payment state must be persisted rather than rolled back
        assertThat(paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(502L).orElseThrow().getStatus().name())
                .isEqualTo("FAILED");

        // Retry with simulateFailure=false succeeds and exposes full attempt history
        PaymentRequest retryReq = new PaymentRequest();
        retryReq.setBookingId(502L);
        retryReq.setAmount(new BigDecimal("300.00"));
        retryReq.setSimulateFailure(false);

        mockMvc.perform(post("/api/payments/process")
                        .header("Authorization", "Bearer " + custToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(retryReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PAID"))
                .andExpect(jsonPath("$.data.attempts.length()").value(2));
    }

    @Test
    void unapprovedBookingPaymentIsRejected() throws Exception {
        String custToken = token("customer@carrental.com", 8L, "ROLE_CUSTOMER");

        BookingSummary pending = new BookingSummary();
        pending.setId(503L);
        pending.setUserId(8L);
        pending.setTotalPrice(new BigDecimal("200.00"));
        pending.setStatus("PENDING");
        pending.setPaymentStatus("PENDING");
        org.mockito.Mockito.when(bookingClient.getBookingById(503L)).thenReturn(pending);

        PaymentRequest req = new PaymentRequest();
        req.setBookingId(503L);
        req.setAmount(new BigDecimal("200.00"));

        mockMvc.perform(post("/api/payments/process")
                        .header("Authorization", "Bearer " + custToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void flywayMigrationSqlExecutesCleanly() {
        var result = Flyway.configure()
                .dataSource("jdbc:h2:mem:flyway_test_payment;MODE=MySQL;DB_CLOSE_DELAY=-1", "sa", "")
                .locations("classpath:db/migration")
                .load()
                .migrate();
        assertThat(result.migrationsExecuted).isEqualTo(2);
    }

    private String token(String email, Long userId, String role) {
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
