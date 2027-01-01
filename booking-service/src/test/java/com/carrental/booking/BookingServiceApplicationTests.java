package com.carrental.booking;

import com.carrental.booking.client.AuthClient;
import com.carrental.booking.client.FleetClient;
import com.carrental.booking.client.PaymentClient;
import com.carrental.booking.dto.AvailabilityDto;
import com.carrental.booking.dto.BookingRequest;
import com.carrental.booking.dto.BookingResponse;
import com.carrental.booking.dto.ExternalModels.*;
import com.carrental.booking.repository.BookingRepository;
import com.carrental.booking.service.BookingService;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.BeforeEach;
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
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"eureka.client.enabled=false", "spring.cloud.discovery.enabled=false"})
@ActiveProfiles("h2")
@AutoConfigureMockMvc
class BookingServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingService bookingService;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @MockBean
    private FleetClient fleetClient;

    @MockBean
    private AuthClient authClient;

    @MockBean
    private PaymentClient paymentClient;

    private CarDto testCar;

    @BeforeEach
    void setupMocks() {
        testCar = new CarDto();
        testCar.setId(500L);
        testCar.setName("Test GT");
        testCar.setBrandName("Porsche");
        testCar.setRegistrationNumber("TS-500");
        testCar.setPricePerDay(new BigDecimal("150.00"));
        testCar.setAvailable(true);
        testCar.setGarageId(1L);
        testCar.setOwnerId(2L);
        testCar.setGarageName("Apex Elite");
        testCar.setGarageCity("Hyderabad");
        testCar.setGarageAddress("Hitech City");
        testCar.setGarageStatus("APPROVED");

        UserDto customer = new UserDto();
        customer.setId(8L);
        customer.setName("John Doe");
        customer.setEmail("customer@carrental.com");
        customer.setRole("ROLE_CUSTOMER");

        UserDto owner = new UserDto();
        owner.setId(2L);
        owner.setName("Rajesh Sharma");
        owner.setEmail("owner@apexrentals.com");
        owner.setRole("ROLE_GARAGE_OWNER");

        when(fleetClient.getCarById(500L)).thenReturn(testCar);
        when(fleetClient.getOwnerCars(2L)).thenReturn(List.of(testCar));
        GarageDto testGarage = new GarageDto();
        testGarage.setId(1L);
        testGarage.setOwnerId(2L);
        testGarage.setName("Apex Elite");
        testGarage.setStatus("APPROVED");
        testGarage.setOwnerBlocked(false);
        when(fleetClient.getGarageById(1L)).thenReturn(testGarage);
        when(fleetClient.getOwnerGarage(2L)).thenReturn(testGarage);
        when(fleetClient.getFleetStats()).thenReturn(Map.of("totalCars", 26L, "availableCars", 26L, "totalGarages", 12L, "pendingGarages", 1L));
        when(authClient.getUserByEmail("customer@carrental.com")).thenReturn(customer);
        when(authClient.getUserByEmail("owner@apexrentals.com")).thenReturn(owner);
        when(authClient.getUserStats()).thenReturn(Map.of("totalUsers", 9L, "totalOwners", 6L, "totalCustomers", 2L));
    }

    @Test
    void availabilityAndDuplicateBookingPreventionWork() throws Exception {
        assertThat(bookingRepository.count()).isGreaterThanOrEqualTo(29);

        AvailabilityDto.Request availReq = new AvailabilityDto.Request();
        availReq.setCarId(500L);
        availReq.setFromDate(LocalDate.now().plusDays(15));
        availReq.setToDate(LocalDate.now().plusDays(18));

        mockMvc.perform(post("/api/customer/cars/check-availability")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(availReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.available").value(true))
                .andExpect(jsonPath("$.data.days").value(3))
                .andExpect(jsonPath("$.data.totalAmount").value(450.0));

        // 5 concurrent booking attempts for identical car & dates -> exactly 1 succeeds
        int threads = 5;
        ExecutorService executor = Executors.newFixedThreadPool(threads);
        CountDownLatch ready = new CountDownLatch(threads);
        CountDownLatch go = new CountDownLatch(1);
        AtomicInteger success = new AtomicInteger();
        AtomicInteger rejected = new AtomicInteger();
        List<Future<?>> futures = new ArrayList<>();

        for (int i = 0; i < threads; i++) {
            futures.add(executor.submit(() -> {
                BookingRequest req = new BookingRequest();
                req.setCarId(500L);
                req.setFromDate(LocalDate.now().plusDays(25));
                req.setToDate(LocalDate.now().plusDays(27));
                ready.countDown();
                try {
                    go.await();
                    bookingService.createBooking("customer@carrental.com", req);
                    success.incrementAndGet();
                } catch (Exception ex) {
                    rejected.incrementAndGet();
                }
            }));
        }
        ready.await(5, TimeUnit.SECONDS);
        go.countDown();
        for (Future<?> f : futures) f.get(10, TimeUnit.SECONDS);
        executor.shutdown();

        assertThat(success.get()).isEqualTo(1);
        assertThat(rejected.get()).isEqualTo(threads - 1);
    }

    @Test
    void bookingLifecyclePaymentAndDashboardsWork() throws Exception {
        BookingRequest req = new BookingRequest();
        req.setCarId(500L);
        req.setFromDate(LocalDate.now().plusDays(40));
        req.setToDate(LocalDate.now().plusDays(42));

        BookingResponse created = bookingService.createBooking("customer@carrental.com", req);
        assertThat(created.getTotalPrice()).isEqualByComparingTo("300.00");

        BookingResponse approved = bookingService.approveBooking("owner@apexrentals.com", created.getId());
        assertThat(approved.getStatus().name()).isEqualTo("APPROVED");

        // Owner cannot mark unpaid booking COMPLETED; invalid status jump rejected
        org.assertj.core.api.Assertions.assertThatThrownBy(() ->
                bookingService.updateOwnerBookingStatus("owner@apexrentals.com", created.getId(),
                        com.carrental.booking.entity.Booking.BookingStatus.COMPLETED))
                .isInstanceOf(com.carrental.booking.exception.BadRequestException.class);

        PaymentDto paidDto = new PaymentDto();
        paidDto.setStatus("PAID");
        when(paymentClient.processPayment(any(PaymentRequest.class))).thenReturn(paidDto);

        BookingResponse paid = bookingService.payBooking("customer@carrental.com", created.getId());
        assertThat(paid.getPaymentStatus().name()).isEqualTo("PAID");

        BookingResponse cancelled = bookingService.cancelBooking("customer@carrental.com", created.getId());
        assertThat(cancelled.getStatus().name()).isEqualTo("CANCELLED");
        assertThat(cancelled.getPaymentStatus().name()).isEqualTo("REFUNDED");

        // Admin & Owner dashboard, read-only bookings, complaints & reviews checks
        String adminToken = token("admin@carrental.com", 1L, "ROLE_ADMIN");
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.commissionRate").value(15.0));

        mockMvc.perform(get("/api/admin/bookings?page=0&size=5")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(org.hamcrest.Matchers.greaterThanOrEqualTo(29)));

        // Admin cannot access customer or owner booking routes
        mockMvc.perform(get("/api/customer/bookings")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/owner/bookings")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());

        // Customer files complaint -> Admin resolves it; Public reviews load
        String custToken = token("customer@carrental.com", 8L, "ROLE_CUSTOMER");
        mockMvc.perform(post("/api/customer/complaints")
                        .header("Authorization", "Bearer " + custToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingId\":" + created.getId() + ",\"subject\":\"Test issue\",\"description\":\"Details here\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/admin/complaints?status=OPEN")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)));

        mockMvc.perform(get("/api/public/reviews/car/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)));

        mockMvc.perform(get("/api/owner/dashboard")
                        .header("Authorization", "Bearer " + token("owner@apexrentals.com", 2L, "ROLE_GARAGE_OWNER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Garage Owner cannot act as customer (cannot access customer bookings)
        mockMvc.perform(get("/api/customer/bookings")
                        .header("Authorization", "Bearer " + token("owner@apexrentals.com", 2L, "ROLE_GARAGE_OWNER")))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidDatesApprovalConflictAndPaidCompletionWork() throws Exception {
        // Past pickup date, inverted return date, and >90-day duration are rejected
        BookingRequest pastReq = new BookingRequest();
        pastReq.setCarId(500L);
        pastReq.setFromDate(LocalDate.now().minusDays(1));
        pastReq.setToDate(LocalDate.now().plusDays(1));
        org.assertj.core.api.Assertions.assertThatThrownBy(() ->
                bookingService.createBooking("customer@carrental.com", pastReq))
                .isInstanceOf(com.carrental.booking.exception.BadRequestException.class);

        BookingRequest invertedReq = new BookingRequest();
        invertedReq.setCarId(500L);
        invertedReq.setFromDate(LocalDate.now().plusDays(10));
        invertedReq.setToDate(LocalDate.now().plusDays(8));
        org.assertj.core.api.Assertions.assertThatThrownBy(() ->
                bookingService.createBooking("customer@carrental.com", invertedReq))
                .isInstanceOf(com.carrental.booking.exception.BadRequestException.class);

        BookingRequest tooLongReq = new BookingRequest();
        tooLongReq.setCarId(500L);
        tooLongReq.setFromDate(LocalDate.now().plusDays(5));
        tooLongReq.setToDate(LocalDate.now().plusDays(100));
        org.assertj.core.api.Assertions.assertThatThrownBy(() ->
                bookingService.createBooking("customer@carrental.com", tooLongReq))
                .isInstanceOf(com.carrental.booking.exception.BadRequestException.class);

        // Create booking -> approve -> pay -> complete succeeds
        BookingRequest validReq = new BookingRequest();
        validReq.setCarId(500L);
        validReq.setFromDate(LocalDate.now().plusDays(55));
        validReq.setToDate(LocalDate.now().plusDays(57));
        BookingResponse created = bookingService.createBooking("customer@carrental.com", validReq);

        BookingResponse approved = bookingService.approveBooking("owner@apexrentals.com", created.getId());
        assertThat(approved.getStatus().name()).isEqualTo("APPROVED");

        PaymentDto paidDto = new PaymentDto();
        paidDto.setStatus("PAID");
        when(paymentClient.processPayment(any(PaymentRequest.class))).thenReturn(paidDto);
        bookingService.payBooking("customer@carrental.com", created.getId());

        BookingResponse completed = bookingService.updateOwnerBookingStatus(
                "owner@apexrentals.com",
                created.getId(),
                com.carrental.booking.entity.Booking.BookingStatus.COMPLETED);
        assertThat(completed.getStatus().name()).isEqualTo("COMPLETED");
    }

    @Test
    void flywayMigrationSqlExecutesCleanly() {
        var result = Flyway.configure()
                .dataSource("jdbc:h2:mem:flyway_test_booking;MODE=MySQL;DB_CLOSE_DELAY=-1", "sa", "")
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
