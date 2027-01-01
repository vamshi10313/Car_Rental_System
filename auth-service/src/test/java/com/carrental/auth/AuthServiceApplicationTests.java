package com.carrental.auth;

import com.carrental.auth.client.FleetClient;
import com.carrental.auth.dto.AuthRequest;
import com.carrental.auth.dto.RegisterRequest;
import com.carrental.auth.entity.User;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"eureka.client.enabled=false", "spring.cloud.discovery.enabled=false"})
@ActiveProfiles("h2")
@AutoConfigureMockMvc
class AuthServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private FleetClient fleetClient;

    @Test
    void registerLoginLogoutAndRoleIsolationWork() throws Exception {
        // Weak password rejected
        RegisterRequest weak = new RegisterRequest();
        weak.setName("Test Customer");
        weak.setEmail("weak@example.com");
        weak.setPassword("pass1234");
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(weak)))
                .andExpect(status().isBadRequest());

        RegisterRequest reg = new RegisterRequest();
        reg.setName("Test Customer");
        reg.setEmail("newcustomer@example.com");
        reg.setPassword("Pass1234");
        reg.setRole(User.Role.ROLE_ADMIN); // Self-registering as ADMIN must downgrade to CUSTOMER

        String regResponse = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.user.role").value("ROLE_CUSTOMER"))
                .andReturn().getResponse().getContentAsString();

        String token = objectMapper.readTree(regResponse).path("data").path("token").asText();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value("newcustomer@example.com"));

        // Customer must be denied access to /api/admin/users
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        // Logout immediately revokes existing token
        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminPaginationBlockUnblockAndInternalSecurityWork() throws Exception {
        // Internal endpoint blocked without shared internal secret
        mockMvc.perform(get("/internal/users/stats"))
                .andExpect(status().isForbidden());

        AuthRequest login = new AuthRequest();
        login.setEmail("admin@carrental.com");
        login.setPassword("admin123");

        String body = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.role").value("ROLE_ADMIN"))
                .andReturn().getResponse().getContentAsString();

        JsonNode root = objectMapper.readTree(body);
        String adminToken = root.path("data").path("token").asText();

        // Paginated & filtered admin user search
        mockMvc.perform(get("/api/admin/users?page=0&size=5")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(org.hamcrest.Matchers.greaterThanOrEqualTo(9)))
                .andExpect(jsonPath("$.data.content.length()").value(5));

        // Login as seeded customer (#8), then Admin blocks #8 -> old token invalidated & login fails
        AuthRequest custLogin = new AuthRequest();
        custLogin.setEmail("customer@carrental.com");
        custLogin.setPassword("customer123");
        String custBody = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(custLogin)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String custToken = objectMapper.readTree(custBody).path("data").path("token").asText();
        Long custId = objectMapper.readTree(custBody).path("data").path("user").path("id").asLong();

        mockMvc.perform(patch("/api/admin/users/" + custId + "/block")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Fraudulent activity\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.blocked").value(true));

        // Blocked customer's old JWT is rejected
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + custToken))
                .andExpect(status().isUnauthorized());

        // Blocked customer cannot log in
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(custLogin)))
                .andExpect(status().isForbidden());

        // Unblock restores login; also verify blocking a garage owner syncs to fleet-service
        mockMvc.perform(patch("/api/admin/users/" + custId + "/unblock")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.blocked").value(false));

        mockMvc.perform(patch("/api/admin/users/2/block")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Compliance review\"}"))
                .andExpect(status().isOk());
        verify(fleetClient).setOwnerBlocked(2L, true);

        mockMvc.perform(patch("/api/admin/users/2/unblock")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void invalidLoginAndTamperedJwtRejectedAndProfileUpdatePreservesRole() throws Exception {
        AuthRequest badPass = new AuthRequest();
        badPass.setEmail("customer@carrental.com");
        badPass.setPassword("WrongPass99");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(badPass)))
                .andExpect(status().isUnauthorized());

        AuthRequest unknown = new AuthRequest();
        unknown.setEmail("nobody@carrental.com");
        unknown.setPassword("Pass1234");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(unknown)))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());

        AuthRequest custLogin = new AuthRequest();
        custLogin.setEmail("customer@carrental.com");
        custLogin.setPassword("customer123");
        String body = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(custLogin)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String token = objectMapper.readTree(body).path("data").path("token").asText();

        mockMvc.perform(put("/api/users/profile")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"John Updated\",\"phone\":\"+91-90000-11111\",\"role\":\"ROLE_ADMIN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("John Updated"))
                .andExpect(jsonPath("$.data.role").value("ROLE_CUSTOMER"));
    }

    @Test
    void flywayMigrationSqlExecutesCleanly() {
        var result = Flyway.configure()
                .dataSource("jdbc:h2:mem:flyway_test_auth;MODE=MySQL;DB_CLOSE_DELAY=-1", "sa", "")
                .locations("classpath:db/migration")
                .load()
                .migrate();
        assertThat(result.migrationsExecuted).isEqualTo(1);
    }
}
