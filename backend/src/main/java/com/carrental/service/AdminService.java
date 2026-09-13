package com.carrental.service;

import com.carrental.dto.BookingResponse;
import com.carrental.dto.DashboardStatsDto;
import com.carrental.dto.UserDto;
import com.carrental.entity.Booking;
import com.carrental.entity.User;
import com.carrental.exception.ResourceNotFoundException;
import com.carrental.repository.BookingRepository;
import com.carrental.repository.CarRepository;
import com.carrental.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final BookingRepository bookingRepository;
    private final CarRepository carRepository;
    private final UserRepository userRepository;
    private final com.carrental.repository.GarageRepository garageRepository;
    private final BookingService bookingService;
    private final GarageService garageService;

    public AdminService(BookingRepository bookingRepository,
                        CarRepository carRepository,
                        UserRepository userRepository,
                        com.carrental.repository.GarageRepository garageRepository,
                        BookingService bookingService,
                        GarageService garageService) {
        this.bookingRepository = bookingRepository;
        this.carRepository = carRepository;
        this.userRepository = userRepository;
        this.garageRepository = garageRepository;
        this.bookingService = bookingService;
        this.garageService = garageService;
    }

    public DashboardStatsDto getDashboardStats() {
        DashboardStatsDto stats = new DashboardStatsDto();

        stats.setTotalCars(carRepository.count());
        stats.setAvailableCars(carRepository.findByAvailableTrue().size());
        stats.setTotalGarages(garageRepository.count());
        stats.setPendingGarages(garageRepository.countByStatus(com.carrental.entity.Garage.GarageStatus.PENDING));
        stats.setTotalOwners(userRepository.findAll().stream().filter(u -> u.getRole() == User.Role.ROLE_GARAGE_OWNER).count());
        stats.setTotalBookings(bookingRepository.count());
        stats.setPendingBookings(bookingRepository.countByStatus(Booking.BookingStatus.PENDING));
        stats.setActiveBookings(bookingRepository.countByStatus(Booking.BookingStatus.APPROVED));
        stats.setTotalCustomers(userRepository.findAll().stream().filter(u -> u.getRole() == User.Role.ROLE_CUSTOMER).count());

        BigDecimal grossRevenue = bookingRepository.calculateTotalRevenue();
        grossRevenue = grossRevenue != null ? grossRevenue : BigDecimal.ZERO;
        stats.setTotalRevenue(grossRevenue);

        // 15% Platform Take-Rate Commission
        BigDecimal platformCommission = grossRevenue.multiply(BigDecimal.valueOf(0.15)).setScale(2, java.math.RoundingMode.HALF_UP);
        // 85% Garage Owner Fleet Payouts
        BigDecimal ownerPayouts = grossRevenue.subtract(platformCommission).setScale(2, java.math.RoundingMode.HALF_UP);

        stats.setPlatformCommission(platformCommission);
        stats.setOwnerPayouts(ownerPayouts);
        stats.setCommissionRate(15.0);

        List<BookingResponse> recent = bookingRepository.findAllByOrderByCreatedAtDesc().stream()
                .limit(5)
                .map(bookingService::mapToResponse)
                .collect(Collectors.toList());
        stats.setRecentBookings(recent);

        return stats;
    }

    public List<com.carrental.dto.GarageDto> getAllGarages(com.carrental.entity.Garage.GarageStatus status) {
        return garageService.getAllGaragesForAdmin(status);
    }

    @Transactional
    public com.carrental.dto.GarageDto updateGarageStatus(Long id, com.carrental.entity.Garage.GarageStatus status) {
        return garageService.updateGarageStatus(id, status);
    }

    public List<BookingResponse> getAllBookings(Booking.BookingStatus status) {
        List<Booking> list;
        if (status != null) {
            list = bookingRepository.findByStatusOrderByCreatedAtDesc(status);
        } else {
            list = bookingRepository.findAllByOrderByCreatedAtDesc();
        }
        return list.stream().map(bookingService::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse updateBookingStatus(Long bookingId, Booking.BookingStatus status) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        booking.setStatus(status);
        if (status == Booking.BookingStatus.COMPLETED && booking.getPaymentStatus() == Booking.PaymentStatus.PENDING) {
            booking.setPaymentStatus(Booking.PaymentStatus.PAID);
        }

        Booking saved = bookingRepository.save(booking);
        return bookingService.mapToResponse(saved);
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(u -> new UserDto(
                        u.getId(),
                        u.getName(),
                        u.getEmail(),
                        u.getPhone(),
                        u.getAddress(),
                        u.getRole(),
                        u.getCreatedAt()
                ))
                .collect(Collectors.toList());
    }

    public com.carrental.dto.AdminAnalyticsDto getAnalytics() {
        com.carrental.dto.AdminAnalyticsDto analytics = new com.carrental.dto.AdminAnalyticsDto();

        BigDecimal grossRevenue = bookingRepository.calculateTotalRevenue();
        grossRevenue = grossRevenue != null ? grossRevenue : BigDecimal.ZERO;
        analytics.setTotalGrossRevenue(grossRevenue);

        BigDecimal platformCommission = grossRevenue.multiply(BigDecimal.valueOf(0.15)).setScale(2, java.math.RoundingMode.HALF_UP);
        BigDecimal partnerPayouts = grossRevenue.subtract(platformCommission).setScale(2, java.math.RoundingMode.HALF_UP);
        analytics.setPlatformCommissionEarnings(platformCommission);
        analytics.setPartnerPayoutsTotal(partnerPayouts);
        analytics.setCommissionRate(15.0);

        analytics.setTotalBookingsCount(bookingRepository.count());
        analytics.setTotalVehiclesCount(carRepository.count());
        analytics.setTotalGaragesCount(garageRepository.count());
        analytics.setTotalUsersCount(userRepository.count());

        // Booking status distribution
        java.util.Map<String, Long> bookingStatusMap = new java.util.HashMap<>();
        for (Booking.BookingStatus status : Booking.BookingStatus.values()) {
            bookingStatusMap.put(status.name(), bookingRepository.countByStatus(status));
        }
        analytics.setBookingStatusDistribution(bookingStatusMap);

        // Garage status distribution
        java.util.Map<String, Long> garageStatusMap = new java.util.HashMap<>();
        for (com.carrental.entity.Garage.GarageStatus status : com.carrental.entity.Garage.GarageStatus.values()) {
            garageStatusMap.put(status.name(), garageRepository.countByStatus(status));
        }
        analytics.setGarageStatusDistribution(garageStatusMap);

        // Fleet Fuel Distribution
        java.util.Map<String, Long> fuelMap = carRepository.findAll().stream()
                .collect(Collectors.groupingBy(c -> c.getFuelType() != null ? c.getFuelType().name() : "OTHER", Collectors.counting()));
        analytics.setFuelTypeDistribution(fuelMap);

        // Fleet Transmission Distribution
        java.util.Map<String, Long> transMap = carRepository.findAll().stream()
                .collect(Collectors.groupingBy(c -> c.getTransmission() != null ? c.getTransmission().name() : "AUTOMATIC", Collectors.counting()));
        analytics.setTransmissionDistribution(transMap);

        // City Garage Distribution
        java.util.Map<String, Long> cityMap = garageRepository.findAll().stream()
                .collect(Collectors.groupingBy(com.carrental.entity.Garage::getCity, Collectors.counting()));
        analytics.setCityGarageDistribution(cityMap);

        // Monthly trends (computed dynamically from bookings)
        List<Booking> allBookings = bookingRepository.findAll();
        java.util.Map<String, List<Booking>> byMonth = allBookings.stream()
                .collect(Collectors.groupingBy(b -> {
                    if (b.getCreatedAt() != null) {
                        return b.getCreatedAt().getMonth().name().substring(0, 3).toUpperCase();
                    } else if (b.getFromDate() != null) {
                        return b.getFromDate().getMonth().name().substring(0, 3).toUpperCase();
                    }
                    return "JAN";
                }));

        List<com.carrental.dto.AdminAnalyticsDto.MonthlyMetric> trends = new java.util.ArrayList<>();
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
        for (String m : months) {
            List<Booking> bList = byMonth.getOrDefault(m.toUpperCase(), java.util.Collections.emptyList());
            long count = bList.size();
            BigDecimal mRev = bList.stream()
                    .filter(b -> b.getStatus() == Booking.BookingStatus.APPROVED || b.getStatus() == Booking.BookingStatus.COMPLETED)
                    .map(Booking::getTotalPrice)
                    .filter(java.util.Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal mCommission = mRev.multiply(BigDecimal.valueOf(0.15)).setScale(2, java.math.RoundingMode.HALF_UP);
            BigDecimal mPayouts = mRev.subtract(mCommission).setScale(2, java.math.RoundingMode.HALF_UP);
            trends.add(new com.carrental.dto.AdminAnalyticsDto.MonthlyMetric(m, count, mRev, mCommission, mPayouts));
        }
        analytics.setMonthlyTrends(trends);

        return analytics;
    }
}
