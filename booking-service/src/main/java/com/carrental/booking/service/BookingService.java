package com.carrental.booking.service;

import com.carrental.booking.client.AuthClient;
import com.carrental.booking.client.FleetClient;
import com.carrental.booking.client.PaymentClient;
import com.carrental.booking.dto.*;
import com.carrental.booking.dto.DashboardAnalyticsDtos.*;
import com.carrental.booking.dto.ExternalModels.*;
import com.carrental.booking.entity.Booking;
import com.carrental.booking.exception.BadRequestException;
import com.carrental.booking.exception.ResourceNotFoundException;
import com.carrental.booking.repository.BookingRepository;
import feign.FeignException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Core business logic for booking availability, reservation creation, owner
 * approvals,
 * payment/refund delegation via OpenFeign, and dashboard/analytics summaries.
 */
@Service
public class BookingService {

    private static final Logger log = LoggerFactory.getLogger(BookingService.class);
    private static final BigDecimal COMMISSION_RATE = new BigDecimal("0.15");
    private static final BigDecimal OWNER_SHARE_RATE = new BigDecimal("0.85");
    private static final long MAX_RENTAL_DAYS = 90;

    // Synchronizes concurrent reservation & approval attempts for the same carId inside this
    // instance before opening the ACID transaction via TransactionTemplate
    private final ConcurrentHashMap<Long, Object> carLocks = new ConcurrentHashMap<>();

    private final BookingRepository bookingRepository;
    private final FleetClient fleetClient;
    private final AuthClient authClient;
    private final PaymentClient paymentClient;
    private final TransactionTemplate transactionTemplate;

    public BookingService(BookingRepository bookingRepository,
            FleetClient fleetClient,
            AuthClient authClient,
            PaymentClient paymentClient,
            PlatformTransactionManager transactionManager) {
        this.bookingRepository = bookingRepository;
        this.fleetClient = fleetClient;
        this.authClient = authClient;
        this.paymentClient = paymentClient;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
    }

    public AvailabilityDto.Response checkAvailability(AvailabilityDto.Request request) {
        CarDto car = fetchCarOrThrow(request.getCarId());

        if (Boolean.TRUE.equals(car.getRemovedByAdmin())) {
            return new AvailabilityDto.Response(false, "This vehicle listing was removed by administration.", 0,
                    car.getPricePerDay(), BigDecimal.ZERO);
        }
        if (Boolean.TRUE.equals(car.getOwnerBlocked())) {
            return new AvailabilityDto.Response(false, "The garage owner for this vehicle is currently suspended.", 0,
                    car.getPricePerDay(), BigDecimal.ZERO);
        }
        if (!Boolean.TRUE.equals(car.getAvailable())) {
            return new AvailabilityDto.Response(false, "This vehicle is currently marked as unavailable.", 0,
                    car.getPricePerDay(), BigDecimal.ZERO);
        }
        if (!"APPROVED".equals(car.getGarageStatus())) {
            String msg = "SUSPENDED".equals(car.getGarageStatus())
                    ? "The garage hosting this vehicle is currently suspended."
                    : "The garage hosting this vehicle is currently pending verification.";
            return new AvailabilityDto.Response(false, msg, 0, car.getPricePerDay(), BigDecimal.ZERO);
        }
        if (request.getFromDate().isBefore(LocalDate.now())) {
            return new AvailabilityDto.Response(false, "Pickup date cannot be in the past.", 0, car.getPricePerDay(),
                    BigDecimal.ZERO);
        }
        if (request.getToDate().isBefore(request.getFromDate())) {
            return new AvailabilityDto.Response(false, "Return date cannot be before pickup date.", 0,
                    car.getPricePerDay(), BigDecimal.ZERO);
        }
        int days = (int) Math.max(1, ChronoUnit.DAYS.between(request.getFromDate(), request.getToDate()));
        if (days > MAX_RENTAL_DAYS) {
            return new AvailabilityDto.Response(false,
                    "Rental duration cannot exceed " + MAX_RENTAL_DAYS + " days.", 0, car.getPricePerDay(),
                    BigDecimal.ZERO);
        }
        if (bookingRepository.hasOverlappingBookings(car.getId(), request.getFromDate(), request.getToDate())) {
            return new AvailabilityDto.Response(false, "Selected vehicle already has a reservation during these dates.",
                    0, car.getPricePerDay(), BigDecimal.ZERO);
        }

        BigDecimal total = car.getPricePerDay().multiply(BigDecimal.valueOf(days));
        return new AvailabilityDto.Response(true, "Vehicle is available for your selected dates!", days,
                car.getPricePerDay(), total);
    }

    /**
     * Acquires a per-car mutex lock before opening an explicit DB transaction via
     * TransactionTemplate, preventing self-invocation AOP proxy bypass.
     */
    public BookingResponse createBooking(String userEmail, BookingRequest request) {
        Object lock = carLocks.computeIfAbsent(request.getCarId(), k -> new Object());
        synchronized (lock) {
            return transactionTemplate.execute(status -> executeCreateBooking(userEmail, request));
        }
    }

    private BookingResponse executeCreateBooking(String userEmail, BookingRequest request) {
        UserDto user = fetchUserByEmailOrThrow(userEmail);
        CarDto car = fetchCarOrThrow(request.getCarId());

        if (Boolean.TRUE.equals(car.getRemovedByAdmin())) {
            throw new BadRequestException("This vehicle listing was removed by administration and cannot be booked.");
        }
        if (Boolean.TRUE.equals(car.getOwnerBlocked())) {
            throw new BadRequestException("This garage owner account is currently suspended.");
        }
        if (!"APPROVED".equals(car.getGarageStatus())) {
            String msg = "SUSPENDED".equals(car.getGarageStatus())
                    ? "This rental garage is currently suspended and cannot accept bookings."
                    : "Cannot book vehicle from an unverified or pending garage.";
            throw new BadRequestException(msg);
        }
        if (!Boolean.TRUE.equals(car.getAvailable())) {
            throw new BadRequestException("Car is currently marked as unavailable for rent");
        }
        if (request.getFromDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Pickup date cannot be in the past");
        }
        if (request.getToDate().isBefore(request.getFromDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }
        int days = (int) Math.max(1, ChronoUnit.DAYS.between(request.getFromDate(), request.getToDate()));
        if (days > MAX_RENTAL_DAYS) {
            throw new BadRequestException("Rental duration cannot exceed " + MAX_RENTAL_DAYS + " days");
        }
        if (!bookingRepository.findOverlappingBookingsForUpdate(car.getId(), request.getFromDate(), request.getToDate()).isEmpty()) {
            throw new BadRequestException("Selected car is already reserved for the chosen date range");
        }

        BigDecimal totalPrice = car.getPricePerDay().multiply(BigDecimal.valueOf(days)).setScale(2, RoundingMode.HALF_UP);
        String defaultLoc = hasText(car.getGarageAddress()) ? car.getGarageAddress() : car.getGarageCity();

        Booking booking = new Booking();
        booking.setUserId(user.getId());
        booking.setUserName(user.getName());
        booking.setUserEmail(user.getEmail());
        booking.setUserPhone(user.getPhone());
        booking.setCarId(car.getId());
        booking.setCarName(car.getName());
        booking.setBrandName(car.getBrandName());
        booking.setRegistrationNumber(car.getRegistrationNumber());
        booking.setCarImageUrl(car.getImageUrl());
        booking.setPricePerDay(car.getPricePerDay());
        booking.setGarageId(car.getGarageId());
        booking.setOwnerId(car.getOwnerId() != null ? car.getOwnerId() : 0L);
        booking.setGarageName(car.getGarageName());
        booking.setGarageCity(car.getGarageCity());
        booking.setGarageAddress(car.getGarageAddress());
        booking.setFromDate(request.getFromDate());
        booking.setToDate(request.getToDate());
        booking.setDays(days);
        booking.setTotalPrice(totalPrice);
        booking.setStatus(Booking.BookingStatus.PENDING);
        booking.setPaymentStatus(Booking.PaymentStatus.PENDING);
        booking.setPickupLocation(
                hasText(request.getPickupLocation()) ? request.getPickupLocation().trim() : defaultLoc);
        booking.setReturnLocation(
                hasText(request.getReturnLocation()) ? request.getReturnLocation().trim() : defaultLoc);
        booking.setNotes(request.getNotes());

        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    public List<BookingResponse> getMyBookings(String userEmail, Booking.BookingStatus status, String search) {
        UserDto user = fetchUserByEmailOrThrow(userEmail);
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .filter(b -> status == null || b.getStatus() == status)
                .filter(b -> matchesSearch(b, search))
                .map(BookingResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public BookingResponse getCustomerBookingById(String userEmail, Long bookingId) {
        UserDto user = fetchUserByEmailOrThrow(userEmail);
        Booking booking = findBookingOrThrow(bookingId);
        if (!Objects.equals(booking.getUserId(), user.getId()) && !"ROLE_ADMIN".equals(user.getRole())) {
            throw new AccessDeniedException("You are not authorized to view this booking record.");
        }
        return BookingResponse.fromEntity(booking);
    }

    @Transactional
    public BookingResponse cancelBooking(String userEmail, Long bookingId) {
        UserDto user = fetchUserByEmailOrThrow(userEmail);
        Booking booking = findBookingForUpdateOrThrow(bookingId);

        if (!Objects.equals(booking.getUserId(), user.getId()) && !"ROLE_ADMIN".equals(user.getRole())) {
            throw new AccessDeniedException("You are not authorized to cancel this booking");
        }
        if (booking.getStatus() == Booking.BookingStatus.CANCELLED
                || booking.getStatus() == Booking.BookingStatus.COMPLETED
                || booking.getStatus() == Booking.BookingStatus.REJECTED) {
            throw new BadRequestException("Cannot cancel booking with status: " + booking.getStatus());
        }
        if (booking.getFromDate() != null && LocalDate.now().isAfter(booking.getFromDate())) {
            throw new BadRequestException("Rentals that have already started cannot be cancelled online.");
        }

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        if (booking.getPaymentStatus() == Booking.PaymentStatus.PAID) {
            try {
                paymentClient.refundBookingPayment(booking.getId(), "Cancelled by customer");
            } catch (Exception ex) {
                log.error("payment-service refund failed for cancelled booking {}: {}", booking.getId(), ex.getMessage());
                throw new BadRequestException("Unable to process refund with payment service right now. Please try again.");
            }
            booking.setPaymentStatus(Booking.PaymentStatus.REFUNDED);
        }
        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse payBooking(String userEmail, Long bookingId) {
        UserDto user = fetchUserByEmailOrThrow(userEmail);
        Booking booking = findBookingForUpdateOrThrow(bookingId);

        if (!Objects.equals(booking.getUserId(), user.getId()) && !"ROLE_ADMIN".equals(user.getRole())) {
            throw new AccessDeniedException("You are not authorized to pay for this booking");
        }
        if (booking.getStatus() != Booking.BookingStatus.APPROVED) {
            throw new BadRequestException("Only APPROVED bookings can be paid. Current status: " + booking.getStatus());
        }
        if (booking.getPaymentStatus() == Booking.PaymentStatus.PAID) {
            return BookingResponse.fromEntity(booking);
        }
        if (booking.getPaymentStatus() == Booking.PaymentStatus.REFUNDED) {
            throw new BadRequestException("Refunded bookings cannot be paid again");
        }

        try {
            PaymentDto payment = paymentClient.processPayment(
                    new PaymentRequest(booking.getId(), booking.getUserId(), booking.getTotalPrice()));
            if (payment == null || !"PAID".equalsIgnoreCase(payment.getStatus())) {
                throw new BadRequestException("Payment was not confirmed by payment-service");
            }
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("payment-service call failed for booking {}: {}", bookingId, ex.getMessage());
            throw new BadRequestException("Payment service is unavailable right now. Please retry.");
        }

        booking.setPaymentStatus(Booking.PaymentStatus.PAID);
        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    public List<BookingResponse> getUpcomingRentals(String userEmail) {
        UserDto user = fetchUserByEmailOrThrow(userEmail);
        return bookingRepository.findUpcomingByUserId(user.getId(), LocalDate.now()).stream()
                .map(BookingResponse::fromEntity).collect(Collectors.toList());
    }

    public List<BookingResponse> getBookingHistory(String userEmail, Booking.BookingStatus status) {
        UserDto user = fetchUserByEmailOrThrow(userEmail);
        return bookingRepository.findHistoryByUserId(user.getId(), LocalDate.now()).stream()
                .filter(b -> status == null || b.getStatus() == status)
                .map(BookingResponse::fromEntity).collect(Collectors.toList());
    }

    public CustomerDashboardDto getCustomerDashboard(String userEmail) {
        UserDto user = fetchUserByEmailOrThrow(userEmail);
        CustomerDashboardDto dto = new CustomerDashboardDto();
        dto.setPendingBookingsCount(
                bookingRepository.countByUserIdAndStatus(user.getId(), Booking.BookingStatus.PENDING));
        dto.setCompletedRentalsCount(
                bookingRepository.countByUserIdAndStatus(user.getId(), Booking.BookingStatus.COMPLETED));
        dto.setTotalSpent(nonNull(bookingRepository.calculateCustomerTotalSpent(user.getId())));
        dto.setUpcomingRentalsCount(bookingRepository.findUpcomingByUserId(user.getId(), LocalDate.now()).size());
        dto.setRecentBookings(bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .limit(5).map(BookingResponse::fromEntity).collect(Collectors.toList()));
        try {
            dto.setRecommendedCars(fleetClient.getRecommendedCars());
            dto.setFavoriteCars(
                    fleetClient.getFavoritesForUser(user.getId()).stream().limit(6).collect(Collectors.toList()));
            Long favCount = fleetClient.getFavoriteCount(user.getId());
            dto.setFavoritesCount(favCount != null ? favCount : 0L);
        } catch (Exception ex) {
            log.warn("fleet-service unavailable while building customer dashboard: {}", ex.getMessage());
        }
        return dto;
    }

    // --- Owner Endpoints ---

    public List<BookingResponse> getOwnerBookings(String ownerEmail, Booking.BookingStatus status, String search) {
        UserDto owner = fetchUserByEmailOrThrow(ownerEmail);
        return bookingRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId()).stream()
                .filter(b -> status == null || b.getStatus() == status)
                .filter(b -> matchesSearch(b, search))
                .map(BookingResponse::fromEntity).collect(Collectors.toList());
    }

    public BookingResponse getOwnerBookingById(String ownerEmail, Long bookingId) {
        UserDto owner = fetchUserByEmailOrThrow(ownerEmail);
        Booking booking = findBookingOrThrow(bookingId);
        assertOwnerOrAdmin(owner, booking);
        return BookingResponse.fromEntity(booking);
    }

    public BookingResponse approveBooking(String ownerEmail, Long bookingId) {
        UserDto owner = fetchUserByEmailOrThrow(ownerEmail);
        Booking initial = findBookingOrThrow(bookingId);
        assertOwnerOrAdmin(owner, initial);

        Object lock = carLocks.computeIfAbsent(initial.getCarId(), k -> new Object());
        synchronized (lock) {
            return transactionTemplate.execute(status -> executeApproveBooking(owner, bookingId));
        }
    }

    private BookingResponse executeApproveBooking(UserDto owner, Long bookingId) {
        Booking booking = findBookingForUpdateOrThrow(bookingId);
        assertOwnerOrAdmin(owner, booking);

        GarageDto garage;
        CarDto car;
        try {
            garage = fleetClient.getGarageById(booking.getGarageId());
            car = fleetClient.getCarById(booking.getCarId());
        } catch (FeignException.NotFound ex) {
            throw new BadRequestException("Associated garage or vehicle no longer exists.");
        } catch (Exception ex) {
            log.warn("Fleet verification failed during approval for booking {}: {}", bookingId, ex.getMessage());
            throw new BadRequestException("Unable to verify garage and vehicle eligibility right now. Please retry.");
        }

        if (garage == null || Boolean.TRUE.equals(garage.getOwnerBlocked())) {
            throw new BadRequestException("Blocked owners cannot approve booking requests.");
        }
        if (!"APPROVED".equals(garage.getStatus())) {
            throw new BadRequestException("Only APPROVED garages can approve booking requests. Current status: " + garage.getStatus());
        }
        if (car == null || Boolean.TRUE.equals(car.getRemovedByAdmin()) || !Boolean.TRUE.equals(car.getAvailable())) {
            throw new BadRequestException("Cannot approve booking for an unavailable or moderated vehicle.");
        }
        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new BadRequestException(
                    "Only PENDING bookings can be approved. Current status: " + booking.getStatus());
        }
        if (booking.getToDate() != null && LocalDate.now().isAfter(booking.getToDate())) {
            throw new BadRequestException("Cannot approve an expired booking request whose return date has already passed.");
        }
        if (!bookingRepository.findOverlappingApprovedBookingsExcludingIdForUpdate(
                booking.getCarId(), booking.getFromDate(), booking.getToDate(), booking.getId()).isEmpty()) {
            throw new BadRequestException("Conflict: vehicle already has an approved booking for those dates.");
        }
        booking.setStatus(Booking.BookingStatus.APPROVED);
        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse rejectBooking(String ownerEmail, Long bookingId) {
        UserDto owner = fetchUserByEmailOrThrow(ownerEmail);
        Booking booking = findBookingForUpdateOrThrow(bookingId);
        assertOwnerOrAdmin(owner, booking);

        if (booking.getStatus() != Booking.BookingStatus.PENDING
                && booking.getStatus() != Booking.BookingStatus.APPROVED) {
            throw new BadRequestException("Cannot reject booking with status: " + booking.getStatus());
        }
        if (booking.getStatus() == Booking.BookingStatus.APPROVED
                && booking.getFromDate() != null && LocalDate.now().isAfter(booking.getFromDate())) {
            throw new BadRequestException("Active rentals that have already started cannot be rejected.");
        }
        booking.setStatus(Booking.BookingStatus.REJECTED);
        if (booking.getPaymentStatus() == Booking.PaymentStatus.PAID) {
            try {
                paymentClient.refundBookingPayment(booking.getId(), "Rejected by garage owner");
            } catch (Exception ex) {
                log.error("payment-service refund failed when rejecting booking {}: {}", booking.getId(), ex.getMessage());
                throw new BadRequestException("Unable to process customer refund with payment service. Rejection aborted.");
            }
            booking.setPaymentStatus(Booking.PaymentStatus.REFUNDED);
        }
        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse updateOwnerBookingStatus(String ownerEmail, Long bookingId, Booking.BookingStatus status) {
        if (status == Booking.BookingStatus.APPROVED)
            return approveBooking(ownerEmail, bookingId);
        if (status == Booking.BookingStatus.REJECTED)
            return rejectBooking(ownerEmail, bookingId);

        UserDto owner = fetchUserByEmailOrThrow(ownerEmail);
        Booking booking = findBookingForUpdateOrThrow(bookingId);
        assertOwnerOrAdmin(owner, booking);
        return applyStatus(booking, status);
    }

    public List<OwnerCalendarEventDto> getOwnerCalendar(String ownerEmail) {
        UserDto owner = fetchUserByEmailOrThrow(ownerEmail);
        List<CarDto> cars = fetchOwnerCarsSafely(owner.getId());
        Map<Long, List<Booking>> byCar = bookingRepository.findCalendarBookingsByOwnerId(owner.getId()).stream()
                .collect(Collectors.groupingBy(Booking::getCarId));
        List<OwnerCalendarEventDto> result = new ArrayList<>();
        for (CarDto car : cars) {
            OwnerCalendarEventDto event = new OwnerCalendarEventDto(
                    car.getId(), car.getName(), car.getBrandName(),
                    car.getRegistrationNumber(), car.getImageUrl(), car.getAvailable());
            List<OwnerCalendarEventDto.CalendarBookingSlot> slots = byCar.getOrDefault(car.getId(), List.of()).stream()
                    .map(b -> new OwnerCalendarEventDto.CalendarBookingSlot(
                            b.getId(), b.getUserId(), b.getUserName(), b.getUserEmail(), b.getUserPhone(),
                            b.getFromDate(), b.getToDate(), b.getDays(), b.getTotalPrice(),
                            b.getStatus(), b.getPaymentStatus(), b.getPickupLocation(), b.getReturnLocation()))
                    .collect(Collectors.toList());
            event.setBookings(slots);
            result.add(event);
        }
        return result;
    }

    public OwnerDashboardStatsDto getOwnerDashboard(String ownerEmail) {
        UserDto owner = fetchUserByEmailOrThrow(ownerEmail);
        GarageDto garage = null;
        try {
            garage = fleetClient.getOwnerGarage(owner.getId());
        } catch (Exception ignored) {
        }
        List<CarDto> cars = fetchOwnerCarsSafely(owner.getId());

        BigDecimal gross = nonNull(bookingRepository.calculateOwnerRevenue(owner.getId()));
        BigDecimal fee = gross.multiply(COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal net = gross.subtract(fee).setScale(2, RoundingMode.HALF_UP);

        OwnerDashboardStatsDto dto = new OwnerDashboardStatsDto();
        dto.setGarageId(garage != null ? garage.getId() : null);
        dto.setGarageName(garage != null ? garage.getName() : "No Garage Registered");
        dto.setGarageStatus(garage != null ? garage.getStatus() : "UNREGISTERED");
        dto.setTotalCars(cars.size());
        dto.setAvailableCars(cars.stream().filter(c -> Boolean.TRUE.equals(c.getAvailable())).count());
        dto.setTotalBookings(bookingRepository.countByOwnerId(owner.getId()));
        dto.setPendingBookings(bookingRepository.countByOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.PENDING));
        dto.setActiveBookings(bookingRepository.countByOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.APPROVED));
        dto.setTotalRevenue(gross);
        dto.setNetEarnings(net);
        dto.setPlatformFee(fee);
        return dto;
    }

    public OwnerRevenueDto getOwnerRevenue(String ownerEmail) {
        UserDto owner = fetchUserByEmailOrThrow(ownerEmail);
        BigDecimal totalGross = nonNull(bookingRepository.calculateOwnerRevenue(owner.getId()));
        BigDecimal fee = totalGross.multiply(COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal net = totalGross.subtract(fee).setScale(2, RoundingMode.HALF_UP);

        LocalDate now = LocalDate.now();
        BigDecimal monthlyGross = nonNull(bookingRepository.calculateOwnerRevenueInPeriod(
                owner.getId(), now.with(TemporalAdjusters.firstDayOfMonth()),
                now.with(TemporalAdjusters.lastDayOfMonth())));
        LocalDate startOfWeek = now.minusDays(now.getDayOfWeek().getValue() - 1);
        BigDecimal weeklyGross = nonNull(bookingRepository.calculateOwnerRevenueInPeriod(
                owner.getId(), startOfWeek, startOfWeek.plusDays(6)));

        List<CarDto> cars = fetchOwnerCarsSafely(owner.getId());
        List<Booking> ownerBookings = bookingRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId());
        Map<Long, List<Booking>> byCar = ownerBookings.stream().collect(Collectors.groupingBy(Booking::getCarId));

        List<OwnerRevenueDto.CarRevenueSummary> carSummaries = cars.stream().map(car -> {
            List<Booking> cList = byCar.getOrDefault(car.getId(), List.of());
            long completed = cList.stream().filter(b -> b.getStatus() == Booking.BookingStatus.COMPLETED).count();
            BigDecimal carGross = cList.stream().filter(this::isSettledOrActive)
                    .map(Booking::getTotalPrice).filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add);
            return new OwnerRevenueDto.CarRevenueSummary(
                    car.getId(), car.getName(), car.getBrandName(), car.getRegistrationNumber(), car.getImageUrl(),
                    cList.size(), completed, carGross,
                    carGross.multiply(OWNER_SHARE_RATE).setScale(2, RoundingMode.HALF_UP));
        }).sorted((a, b) -> b.getGrossRevenue().compareTo(a.getGrossRevenue())).collect(Collectors.toList());

        List<OwnerRevenueDto.MonthlyRevenueTrend> trends = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            LocalDate target = now.minusMonths(i);
            LocalDate mStart = target.with(TemporalAdjusters.firstDayOfMonth());
            LocalDate mEnd = target.with(TemporalAdjusters.lastDayOfMonth());
            BigDecimal mGross = nonNull(bookingRepository.calculateOwnerRevenueInPeriod(owner.getId(), mStart, mEnd));
            long count = ownerBookings.stream()
                    .filter(this::isSettledOrActive)
                    .filter(b -> b.getFromDate() != null && !b.getFromDate().isBefore(mStart)
                            && !b.getFromDate().isAfter(mEnd))
                    .count();
            trends.add(new OwnerRevenueDto.MonthlyRevenueTrend(
                    target.getMonth().name().substring(0, 3) + " " + target.getYear(),
                    mGross, mGross.multiply(OWNER_SHARE_RATE).setScale(2, RoundingMode.HALF_UP), count));
        }

        OwnerRevenueDto dto = new OwnerRevenueDto();
        dto.setTotalRevenue(totalGross);
        dto.setPlatformFee(fee);
        dto.setNetEarnings(net);
        dto.setMonthlyRevenue(monthlyGross);
        dto.setMonthlyNet(monthlyGross.multiply(OWNER_SHARE_RATE).setScale(2, RoundingMode.HALF_UP));
        dto.setWeeklyRevenue(weeklyGross);
        dto.setWeeklyNet(weeklyGross.multiply(OWNER_SHARE_RATE).setScale(2, RoundingMode.HALF_UP));
        dto.setCompletedRentals(
                bookingRepository.countByOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.COMPLETED));
        dto.setActiveRentals(bookingRepository.countByOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.APPROVED));
        dto.setCarRevenueList(carSummaries);
        dto.setMonthlyTrends(trends);
        return dto;
    }

    public OwnerAnalyticsDto getOwnerAnalytics(String ownerEmail) {
        UserDto owner = fetchUserByEmailOrThrow(ownerEmail);
        List<CarDto> cars = fetchOwnerCarsSafely(owner.getId());
        List<Booking> bookings = bookingRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId());

        long totalCars = cars.size();
        long activeCars = cars.stream().filter(c -> Boolean.TRUE.equals(c.getAvailable())).count();
        long totalBookings = bookings.size();
        long pending = bookings.stream().filter(b -> b.getStatus() == Booking.BookingStatus.PENDING).count();
        long approved = bookings.stream().filter(b -> b.getStatus() == Booking.BookingStatus.APPROVED).count();
        long completed = bookings.stream().filter(b -> b.getStatus() == Booking.BookingStatus.COMPLETED).count();
        long cancelled = bookings.stream().filter(b -> b.getStatus() == Booking.BookingStatus.CANCELLED).count();
        long rejected = bookings.stream().filter(b -> b.getStatus() == Booking.BookingStatus.REJECTED).count();

        LocalDate today = LocalDate.now();
        Set<Long> bookedToday = bookings.stream()
                .filter(b -> (b.getStatus() == Booking.BookingStatus.PENDING
                        || b.getStatus() == Booking.BookingStatus.APPROVED)
                        && !b.getFromDate().isAfter(today) && !b.getToDate().isBefore(today))
                .map(Booking::getCarId).collect(Collectors.toSet());
        double utilization = totalCars > 0 ? ((double) bookedToday.size() / totalCars) * 100 : 0.0;
        double approvalRate = totalBookings > 0 ? ((double) (approved + completed) / totalBookings) * 100 : 0.0;
        double completionRate = (approved + completed) > 0 ? ((double) completed / (approved + completed)) * 100 : 0.0;

        BigDecimal gross = nonNull(bookingRepository.calculateOwnerRevenue(owner.getId()));
        long settled = approved + completed;

        Map<Long, List<Booking>> byCar = bookings.stream().collect(Collectors.groupingBy(Booking::getCarId));
        String mostRented = "None", highestRevCar = "None";
        long maxCount = 0;
        BigDecimal maxRev = BigDecimal.ZERO;
        for (CarDto car : cars) {
            List<Booking> cList = byCar.getOrDefault(car.getId(), List.of());
            if (cList.size() > maxCount) {
                maxCount = cList.size();
                mostRented = car.getName();
            }
            BigDecimal rev = cList.stream().filter(this::isSettledOrActive)
                    .map(Booking::getTotalPrice).filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add);
            if (rev.compareTo(maxRev) > 0) {
                maxRev = rev;
                highestRevCar = car.getName();
            }
        }

        OwnerAnalyticsDto dto = new OwnerAnalyticsDto();
        dto.setTotalCars(totalCars);
        dto.setActiveCars(activeCars);
        dto.setInactiveCars(totalCars - activeCars);
        dto.setTotalBookings(totalBookings);
        dto.setPendingBookings(pending);
        dto.setApprovedBookings(approved);
        dto.setCompletedBookings(completed);
        dto.setCancelledBookings(cancelled);
        dto.setRejectedBookings(rejected);
        dto.setUtilizationRate(Math.round(utilization * 10.0) / 10.0);
        dto.setApprovalRate(Math.round(approvalRate * 10.0) / 10.0);
        dto.setCompletionRate(Math.round(completionRate * 10.0) / 10.0);
        dto.setTotalGrossRevenue(gross);
        dto.setTotalNetEarnings(gross.multiply(OWNER_SHARE_RATE).setScale(2, RoundingMode.HALF_UP));
        dto.setAverageBookingValue(
                settled > 0 ? gross.divide(BigDecimal.valueOf(settled), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO);
        dto.setMostRentedCar(mostRented);
        dto.setMostRentedCarBookings(maxCount);
        dto.setHighestRevenueCar(highestRevCar);
        dto.setHighestRevenueCarAmount(maxRev);
        return dto;
    }

    // --- Admin Read-Only Oversight & Analytics ---

    public PageResponse<BookingResponse> getAdminBookings(Booking.BookingStatus status,
                                                        Booking.PaymentStatus paymentStatus,
                                                        String search,
                                                        int page,
                                                        int size) {
        String cleanSearch = hasText(search) ? search.trim() : null;
        Page<Booking> res = bookingRepository.searchAdminBookings(
                status, paymentStatus, cleanSearch,
                PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size))));
        List<BookingResponse> content = res.getContent().stream()
                .map(BookingResponse::fromEntity)
                .collect(Collectors.toList());
        return new PageResponse<>(content, res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    public AdminDashboardStatsDto getAdminDashboard() {
        AdminDashboardStatsDto dto = new AdminDashboardStatsDto();
        BigDecimal gross = nonNull(bookingRepository.calculateTotalRevenue());
        BigDecimal commission = gross.multiply(COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);

        dto.setTotalBookings(bookingRepository.count());
        dto.setPendingBookings(bookingRepository.countByStatus(Booking.BookingStatus.PENDING));
        dto.setActiveBookings(bookingRepository.countByStatus(Booking.BookingStatus.APPROVED));
        dto.setTotalRevenue(gross);
        dto.setPlatformCommission(commission);
        dto.setOwnerPayouts(gross.subtract(commission).setScale(2, RoundingMode.HALF_UP));
        dto.setRecentBookings(bookingRepository.findTop5ByOrderByCreatedAtDesc().stream()
                .map(BookingResponse::fromEntity).collect(Collectors.toList()));

        try {
            Map<String, Long> userStats = authClient.getUserStats();
            dto.setTotalOwners(userStats.getOrDefault("totalOwners", 0L));
            dto.setTotalCustomers(userStats.getOrDefault("totalCustomers", 0L));
        } catch (Exception ex) {
            dto.setPartialStats(true);
            log.warn("auth-service stats unavailable: {}", ex.getMessage());
        }

        try {
            Map<String, Object> fleetStats = fleetClient.getFleetStats();
            dto.setTotalCars(((Number) fleetStats.getOrDefault("totalCars", 0)).longValue());
            dto.setAvailableCars(((Number) fleetStats.getOrDefault("availableCars", 0)).longValue());
            dto.setTotalGarages(((Number) fleetStats.getOrDefault("totalGarages", 0)).longValue());
            dto.setPendingGarages(((Number) fleetStats.getOrDefault("pendingGarages", 0)).longValue());
        } catch (Exception ex) {
            dto.setPartialStats(true);
            log.warn("fleet-service stats unavailable: {}", ex.getMessage());
        }

        return dto;
    }

    @SuppressWarnings("unchecked")
    public AdminAnalyticsDto getAdminAnalytics() {
        AdminAnalyticsDto dto = new AdminAnalyticsDto();
        BigDecimal gross = nonNull(bookingRepository.calculateTotalRevenue());
        BigDecimal commission = gross.multiply(COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);

        dto.setTotalGrossRevenue(gross);
        dto.setPlatformCommissionEarnings(commission);
        dto.setPartnerPayoutsTotal(gross.subtract(commission).setScale(2, RoundingMode.HALF_UP));
        dto.setTotalBookingsCount(bookingRepository.count());

        Map<String, Long> statusDist = new LinkedHashMap<>();
        for (Booking.BookingStatus s : Booking.BookingStatus.values()) {
            statusDist.put(s.name(), bookingRepository.countByStatus(s));
        }
        dto.setBookingStatusDistribution(statusDist);

        try {
            Map<String, Long> userStats = authClient.getUserStats();
            dto.setTotalUsersCount(userStats.getOrDefault("totalUsers", 0L));
        } catch (Exception ignored) {
        }

        try {
            Map<String, Object> fleetStats = fleetClient.getFleetStats();
            dto.setTotalVehiclesCount(((Number) fleetStats.getOrDefault("totalCars", 0)).longValue());
            dto.setTotalGaragesCount(((Number) fleetStats.getOrDefault("totalGarages", 0)).longValue());
            dto.setGarageStatusDistribution((Map<String, Long>) fleetStats.get("garageStatusDistribution"));
            dto.setFuelTypeDistribution((Map<String, Long>) fleetStats.get("fuelTypeDistribution"));
            dto.setTransmissionDistribution((Map<String, Long>) fleetStats.get("transmissionDistribution"));
            dto.setCityGarageDistribution((Map<String, Long>) fleetStats.get("cityGarageDistribution"));
        } catch (Exception ignored) {
        }

        int currentYear = Year.now().getValue();
        LocalDate yearStartDate = LocalDate.of(currentYear, 1, 1);
        LocalDate yearEndDate = LocalDate.of(currentYear, 12, 31);
        LocalDateTime yearStartDt = yearStartDate.atStartOfDay();
        LocalDateTime nextYearStartDt = yearStartDate.plusYears(1).atStartOfDay();
        Map<String, List<Booking>> byMonth = bookingRepository
                .findBookingsForYear(yearStartDt, nextYearStartDt, yearStartDate, yearEndDate).stream()
                .collect(Collectors.groupingBy(b -> b.getCreatedAt() != null
                        ? b.getCreatedAt().getMonth().name().substring(0, 3).toUpperCase()
                        : b.getFromDate().getMonth().name().substring(0, 3).toUpperCase()));

        String[] months = { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" };
        List<AdminAnalyticsDto.MonthlyMetric> trends = new ArrayList<>();
        for (String m : months) {
            List<Booking> bList = byMonth.getOrDefault(m.toUpperCase(), List.of());
            BigDecimal mRev = bList.stream()
                    .filter(b -> isSettledOrActive(b) && b.getPaymentStatus() == Booking.PaymentStatus.PAID)
                    .map(Booking::getTotalPrice).filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal mComm = mRev.multiply(COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);
            trends.add(new AdminAnalyticsDto.MonthlyMetric(m, bList.size(), mRev, mComm,
                    mRev.subtract(mComm).setScale(2, RoundingMode.HALF_UP)));
        }
        dto.setMonthlyTrends(trends);
        return dto;
    }

    // --- Internal OpenFeign Support ---

    public BookingResponse getBookingInternal(Long id) {
        return BookingResponse.fromEntity(findBookingOrThrow(id));
    }

    public Map<Long, List<AvailabilityDto.BookedRangeDto>> getActiveRanges(List<Long> carIds, LocalDate fromDate) {
        if (carIds == null || carIds.isEmpty())
            return Map.of();
        LocalDate effective = fromDate != null ? fromDate : LocalDate.now();
        return bookingRepository.findActiveBookingsForCarIds(carIds, effective).stream()
                .collect(Collectors.groupingBy(
                        Booking::getCarId,
                        Collectors.mapping(b -> new AvailabilityDto.BookedRangeDto(b.getFromDate(), b.getToDate(),
                                b.getStatus().name()), Collectors.toList())));
    }

    public long countBookingsByCar(Long carId) {
        return bookingRepository.countByCarId(carId);
    }

    @Transactional
    public void syncPaymentStatus(Long bookingId, Booking.PaymentStatus status) {
        Booking booking = findBookingForUpdateOrThrow(bookingId);
        if (status == Booking.PaymentStatus.PAID
                && (booking.getStatus() == Booking.BookingStatus.CANCELLED || booking.getStatus() == Booking.BookingStatus.REJECTED)) {
            throw new BadRequestException("Cannot mark a cancelled or rejected booking as PAID");
        }
        booking.setPaymentStatus(status);
        if (status == Booking.PaymentStatus.REFUNDED
                && (booking.getStatus() == Booking.BookingStatus.PENDING || booking.getStatus() == Booking.BookingStatus.APPROVED)) {
            booking.setStatus(Booking.BookingStatus.CANCELLED);
        }
        bookingRepository.save(booking);
    }

    @Transactional
    public void cancelBookingsForGarage(Long garageId, String reason) {
        cancelBookingsList(
                bookingRepository.findByGarageIdAndStatusIn(garageId,
                        List.of(Booking.BookingStatus.PENDING, Booking.BookingStatus.APPROVED)),
                reason
        );
    }

    @Transactional
    public void cancelBookingsForCar(Long carId, String reason) {
        cancelBookingsList(
                bookingRepository.findByCarIdAndStatusIn(carId,
                        List.of(Booking.BookingStatus.PENDING, Booking.BookingStatus.APPROVED)),
                reason
        );
    }

    private void cancelBookingsList(List<Booking> bookings, String reason) {
        for (Booking b : bookings) {
            b.setStatus(Booking.BookingStatus.CANCELLED);
            if (hasText(reason)) {
                b.setNotes(reason.length() > 490 ? reason.substring(0, 490) : reason);
            }
            if (b.getPaymentStatus() == Booking.PaymentStatus.PAID) {
                b.setPaymentStatus(Booking.PaymentStatus.REFUNDED);
                try {
                    paymentClient.refundBookingPayment(b.getId(), reason);
                } catch (Exception ex) {
                    log.warn("Could not notify payment-service refund for booking {}: {}", b.getId(), ex.getMessage());
                }
            }
            bookingRepository.save(b);
        }
    }

    private BookingResponse applyStatus(Booking booking, Booking.BookingStatus status) {
        if (status == null) {
            throw new BadRequestException("Target booking status is required");
        }
        Booking.BookingStatus current = booking.getStatus();
        if (status == Booking.BookingStatus.COMPLETED) {
            if (current != Booking.BookingStatus.APPROVED) {
                throw new BadRequestException("Only APPROVED rentals can be marked COMPLETED. Current status: " + current);
            }
            if (booking.getPaymentStatus() != Booking.PaymentStatus.PAID) {
                throw new BadRequestException("Booking payment must be PAID before marking rental as COMPLETED.");
            }
            booking.setStatus(Booking.BookingStatus.COMPLETED);
            return BookingResponse.fromEntity(bookingRepository.save(booking));
        }
        if (status == Booking.BookingStatus.CANCELLED) {
            if (current != Booking.BookingStatus.PENDING && current != Booking.BookingStatus.APPROVED) {
                throw new BadRequestException("Cannot cancel booking with status: " + current);
            }
            booking.setStatus(Booking.BookingStatus.CANCELLED);
            if (booking.getPaymentStatus() == Booking.PaymentStatus.PAID) {
                try {
                    paymentClient.refundBookingPayment(booking.getId(), "Cancelled by garage owner");
                } catch (Exception ex) {
                    log.error("payment-service refund failed when cancelling booking {}: {}", booking.getId(), ex.getMessage());
                    throw new BadRequestException("Unable to process refund with payment service right now.");
                }
                booking.setPaymentStatus(Booking.PaymentStatus.REFUNDED);
            }
            return BookingResponse.fromEntity(bookingRepository.save(booking));
        }
        throw new BadRequestException("Invalid booking status transition from " + current + " to " + status);
    }

    private CarDto fetchCarOrThrow(Long carId) {
        try {
            CarDto car = fleetClient.getCarById(carId);
            if (car == null)
                throw new ResourceNotFoundException("Car not found with id: " + carId);
            return car;
        } catch (FeignException.NotFound ex) {
            throw new ResourceNotFoundException("Car not found with id: " + carId);
        } catch (ResourceNotFoundException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BadRequestException("Fleet service is unavailable right now. Please try again.");
        }
    }

    private UserDto fetchUserByEmailOrThrow(String email) {
        try {
            UserDto user = authClient.getUserByEmail(email);
            if (user == null || user.getId() == null)
                throw new ResourceNotFoundException("Authenticated user account was not found");
            return user;
        } catch (FeignException.NotFound ex) {
            throw new ResourceNotFoundException("Authenticated user account was not found");
        } catch (ResourceNotFoundException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BadRequestException("Auth service is unavailable right now. Please try again.");
        }
    }

    private List<CarDto> fetchOwnerCarsSafely(Long ownerId) {
        try {
            List<CarDto> cars = fleetClient.getOwnerCars(ownerId);
            return cars != null ? cars : List.of();
        } catch (Exception ex) {
            log.warn("fleet-service unavailable while fetching owner {} cars: {}", ownerId, ex.getMessage());
            return List.of();
        }
    }

    private Booking findBookingOrThrow(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
    }

    private Booking findBookingForUpdateOrThrow(Long id) {
        return bookingRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
    }

    private void assertOwnerOrAdmin(UserDto user, Booking booking) {
        if (!Objects.equals(booking.getOwnerId(), user.getId())) {
            throw new AccessDeniedException("You are not authorized to manage this booking.");
        }
    }

    private boolean isSettledOrActive(Booking b) {
        return (b.getStatus() == Booking.BookingStatus.APPROVED || b.getStatus() == Booking.BookingStatus.COMPLETED)
                && b.getPaymentStatus() == Booking.PaymentStatus.PAID;
    }

    private boolean matchesSearch(Booking b, String search) {
        if (!hasText(search))
            return true;
        String s = search.trim().toLowerCase();
        String carFull = ((b.getBrandName() != null ? b.getBrandName() + " " : "")
                + (b.getCarName() != null ? b.getCarName() : "")).toLowerCase();
        String garage = b.getGarageName() != null ? b.getGarageName().toLowerCase() : "";
        String cust = b.getUserName() != null ? b.getUserName().toLowerCase() : "";
        return carFull.contains(s) || garage.contains(s) || cust.contains(s) || String.valueOf(b.getId()).contains(s);
    }

    private BigDecimal nonNull(BigDecimal v) {
        return v != null ? v : BigDecimal.ZERO;
    }

    private boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }
}
