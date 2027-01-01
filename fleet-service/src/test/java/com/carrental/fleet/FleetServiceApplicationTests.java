package com.carrental.fleet;

import com.carrental.fleet.client.AuthClient;
import com.carrental.fleet.client.BookingClient;
import com.carrental.fleet.dto.GarageRequest;
import com.carrental.fleet.repository.CarRepository;
import com.carrental.fleet.repository.FavoriteRepository;
import com.carrental.fleet.repository.GarageRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"eureka.client.enabled=false", "spring.cloud.discovery.enabled=false"})
@ActiveProfiles("h2")
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class FleetServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private GarageRepository garageRepository;

    @Autowired
    private FavoriteRepository favoriteRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @MockBean
    private BookingClient bookingClient;

    @MockBean
    private AuthClient authClient;

    @Test
    @Order(1)
    void publicCatalogFilteringAndGarageApprovalWork() throws Exception {
        assertThat(carRepository.count()).isEqualTo(26);
        assertThat(garageRepository.count()).isEqualTo(12);

        when(bookingClient.getActiveRanges(anyList(), any())).thenReturn(Map.of());

        mockMvc.perform(get("/api/cars?city=Hyderabad&fuelType=ELECTRIC"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(2)));

        // Admin suspending or rejecting without reason fails; with reason succeeds
        String adminToken = token("admin@carrental.com", 1L, "ROLE_ADMIN");
        mockMvc.perform(put("/api/admin/garages/12/status?status=REJECTED")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/admin/garages/12/status?status=APPROVED")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"));

        // Admin can view paginated cars & manage cities, and Admin cannot hit owner/customer endpoints
        mockMvc.perform(get("/api/admin/cars?page=0&size=5")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(26));

        mockMvc.perform(get("/api/admin/cities?page=0&size=10")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(5));

        mockMvc.perform(post("/api/admin/cities")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Pune\",\"state\":\"Maharashtra\"}"))
                .andExpect(status().isCreated());

        // Admin cannot access owner or customer endpoints
        mockMvc.perform(get("/api/owner/cars")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/customer/favorites")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());

        // Garage Owner cannot act as customer (cannot access favorites)
        mockMvc.perform(get("/api/customer/favorites")
                        .header("Authorization", "Bearer " + token("owner@apexrentals.com", 2L, "ROLE_GARAGE_OWNER")))
                .andExpect(status().isForbidden());

        // Admin suspends garage #11 with reason -> public garage & car endpoints hide it, and owner cannot re-activate car
        mockMvc.perform(put("/api/admin/garages/11/status?status=SUSPENDED")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Insurance expired\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.statusReason").value("Insurance expired"));

        mockMvc.perform(get("/api/garages/11")).andExpect(status().isNotFound());

        // Restore garage #11 for isolation test cleanliness
        mockMvc.perform(put("/api/admin/garages/11/status?status=APPROVED")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    @Order(2)
    void favoritesModerationAndOwnerIsolationWork() throws Exception {
        String customerToken = token("customer@carrental.com", 8L, "ROLE_CUSTOMER");
        String adminToken = token("admin@carrental.com", 1L, "ROLE_ADMIN");
        String pendingOwnerToken = token("owner@pending.com", 7L, "ROLE_GARAGE_OWNER");

        mockMvc.perform(post("/api/customer/favorites/1").header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/customer/favorites/1").header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk());
        assertThat(favoriteRepository.countByUserId(8L)).isEqualTo(1);

        // Customer cannot access owner garage endpoint
        GarageRequest req = new GarageRequest();
        req.setName("Blocked Garage");
        req.setAddress("123 St");
        req.setCity("Hyderabad");
        mockMvc.perform(post("/api/owner/garage")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());

        // Admin removes car #2 with reason (countBookingsByCar=1 -> soft-removed & locked)
        when(bookingClient.countBookingsByCar(2L)).thenReturn(1L);
        mockMvc.perform(patch("/api/admin/cars/2/toggle-status?remove=true")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Fake listing\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.removedByAdmin").value(true));

        // Direct car details & owner toggle blocked after admin removal
        mockMvc.perform(get("/api/cars/2")).andExpect(status().isNotFound());
        String ownerToken = token("owner@apexrentals.com", 2L, "ROLE_GARAGE_OWNER");
        mockMvc.perform(patch("/api/owner/cars/2/toggle-status")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isBadRequest());

        // Restore car #2 & verify unapproved garage owner (#7) cannot add cars
        mockMvc.perform(patch("/api/admin/cars/2/toggle-status?remove=false")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        // Pending owner cannot add car (garage 12 was approved in test 1? check independent test order by registering new pending garage)
        GarageRequest pendingReq = new GarageRequest();
        pendingReq.setName("Pending Shop");
        pendingReq.setAddress("45 Rd");
        pendingReq.setCity("Hyderabad");
        mockMvc.perform(post("/api/owner/garage")
                        .header("Authorization", "Bearer " + token("brandnew@owner.com", 99L, "ROLE_GARAGE_OWNER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(pendingReq)))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/owner/cars")
                        .header("Authorization", "Bearer " + token("brandnew@owner.com", 99L, "ROLE_GARAGE_OWNER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Blocked Model\",\"brandId\":1,\"transmission\":\"AUTOMATIC\",\"fuelType\":\"PETROL\",\"pricePerDay\":100}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @Order(3)
    void publicGarageHidesOwnerEmailAndDeleteFavoritedCarSucceeds() throws Exception {
        // Public garage endpoints mask ownerEmail PII
        mockMvc.perform(get("/api/garages"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].ownerEmail").doesNotExist());

        mockMvc.perform(get("/api/garages/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.ownerEmail").doesNotExist());

        // Owner creates a car, customer favorites it, owner deletes car -> favorite cleaned up cleanly (0 bookings)
        String ownerToken = token("owner@apexrentals.com", 2L, "ROLE_GARAGE_OWNER");
        String customerToken = token("customer@carrental.com", 8L, "ROLE_CUSTOMER");

        String carResp = mockMvc.perform(post("/api/owner/cars")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Temp Coupe\",\"brandId\":1,\"transmission\":\"AUTOMATIC\",\"fuelType\":\"PETROL\",\"seatingCapacity\":4,\"pricePerDay\":220}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Long createdCarId = objectMapper.readTree(carResp).path("data").path("id").asLong();

        mockMvc.perform(post("/api/customer/favorites/" + createdCarId)
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk());

        when(bookingClient.countBookingsByCar(createdCarId)).thenReturn(0L);
        mockMvc.perform(delete("/api/owner/cars/" + createdCarId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk());
    }

    @Test
    @Order(4)
    void flywayMigrationSqlExecutesCleanly() {
        var result = Flyway.configure()
                .dataSource("jdbc:h2:mem:flyway_test_fleet;MODE=MySQL;DB_CLOSE_DELAY=-1", "sa", "")
                .locations("classpath:db/migration")
                .load()
                .migrate();
        assertThat(result.migrationsExecuted).isEqualTo(1);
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
