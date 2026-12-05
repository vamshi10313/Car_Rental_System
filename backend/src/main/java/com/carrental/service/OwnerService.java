package com.carrental.service;

import com.carrental.dto.*;
import com.carrental.entity.Booking;
import com.carrental.entity.Brand;
import com.carrental.entity.Car;
import com.carrental.entity.Garage;
import com.carrental.entity.User;
import com.carrental.exception.BadRequestException;
import com.carrental.exception.ResourceNotFoundException;
import com.carrental.repository.BookingRepository;
import com.carrental.repository.BrandRepository;
import com.carrental.repository.CarRepository;
import com.carrental.repository.GarageRepository;
import com.carrental.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OwnerService {

    private final GarageRepository garageRepository;
    private final CarRepository carRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final BrandRepository brandRepository;
    private final GarageService garageService;
    private final CarService carService;
    private final BookingService bookingService;

    public OwnerService(GarageRepository garageRepository,
                        CarRepository carRepository,
                        BookingRepository bookingRepository,
                        UserRepository userRepository,
                        BrandRepository brandRepository,
                        GarageService garageService,
                        CarService carService,
                        BookingService bookingService) {
        this.garageRepository = garageRepository;
        this.carRepository = carRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.brandRepository = brandRepository;
        this.garageService = garageService;
        this.carService = carService;
        this.bookingService = bookingService;
    }

    private User getAuthenticatedOwner(String ownerEmail) {
        return userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found with email: " + ownerEmail));
    }

    private void requireNotSuspended(Garage garage, String actionDescription) {
        if (garage != null && garage.getStatus() == Garage.GarageStatus.SUSPENDED) {
            throw new BadRequestException(
                    "Your garage is currently suspended by platform administration. You cannot " + actionDescription + ".");
        }
    }

    // ==========================================
    // 1. GARAGE MANAGEMENT
    // ==========================================
    public GarageDto getOwnerGarage(String ownerEmail) {
        return garageService.getGarageByOwnerEmail(ownerEmail);
    }

    @Transactional
    public GarageDto registerOrUpdateGarage(String ownerEmail, GarageRequest request) {
        return garageService.createOrUpdateOwnerGarage(ownerEmail, request);
    }

    // ==========================================
    // 2. FLEET (CAR) MANAGEMENT
    // ==========================================
    public List<CarDto> getOwnerCars(String ownerEmail, String search, Boolean available) {
        User owner = getAuthenticatedOwner(ownerEmail);
        List<Car> cars = carRepository.findByGarageOwnerId(owner.getId());

        return cars.stream()
                .filter(c -> {
                    if (search == null || search.trim().isEmpty()) return true;
                    String s = search.toLowerCase();
                    return (c.getName() != null && c.getName().toLowerCase().contains(s)) ||
                           (c.getBrand() != null && c.getBrand().getName().toLowerCase().contains(s)) ||
                           (c.getRegistrationNumber() != null && c.getRegistrationNumber().toLowerCase().contains(s));
                })
                .filter(c -> {
                    if (available == null) return true;
                    return Objects.equals(c.getAvailable(), available);
                })
                .map(carService::mapToDto)
                .collect(Collectors.toList());
    }

    public CarDto getOwnerCarById(String ownerEmail, Long carId) {
        User owner = getAuthenticatedOwner(ownerEmail);
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));

        if (car.getGarage() == null || !car.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to view this car.");
        }

        return carService.mapToDto(car);
    }

    @Transactional
    public CarDto createCarForOwner(String ownerEmail, CarDto dto) {
        User owner = getAuthenticatedOwner(ownerEmail);

        Garage garage = garageRepository.findFirstByOwnerId(owner.getId())
                .orElseThrow(() -> new BadRequestException("You must register a garage before adding cars to your fleet."));
        requireNotSuspended(garage, "add vehicles");

        Brand brand = null;
        if (dto.getBrandId() != null) {
            brand = brandRepository.findById(dto.getBrandId()).orElse(null);
        }
        if (brand == null && dto.getBrandName() != null && !dto.getBrandName().trim().isEmpty()) {
            brand = brandRepository.findByNameIgnoreCase(dto.getBrandName().trim())
                    .orElseGet(() -> {
                        Brand newBrand = new Brand();
                        newBrand.setName(dto.getBrandName().trim());
                        newBrand.setCountry("International");
                        return brandRepository.save(newBrand);
                    });
        }
        if (brand == null) {
            brand = brandRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new BadRequestException("No vehicle brand available. Please contact administrator."));
        }

        Car car = new Car();
        car.setName(dto.getName());
        car.setBrand(brand);
        car.setGarage(garage);
        car.setRegistrationNumber(dto.getRegistrationNumber());
        if (dto.getCarType() != null) {
            car.setCarType(dto.getCarType());
        }
        car.setModelYear(dto.getModelYear());
        car.setColor(dto.getColor());
        car.setTransmission(dto.getTransmission());
        car.setFuelType(dto.getFuelType());
        car.setSeatingCapacity(dto.getSeatingCapacity());
        car.setPricePerDay(dto.getPricePerDay());
        car.setDescription(dto.getDescription());
        car.setImageUrl(dto.getImageUrl());
        car.setAvailable(dto.getAvailable() != null ? dto.getAvailable() : true);

        Car saved = carRepository.save(car);
        return carService.mapToDto(saved);
    }

    @Transactional
    public CarDto updateCarForOwner(String ownerEmail, Long carId, CarDto dto) {
        User owner = getAuthenticatedOwner(ownerEmail);

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));

        if (car.getGarage() == null || !car.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to edit this car.");
        }
        requireNotSuspended(car.getGarage(), "edit vehicles");

        Brand brand = car.getBrand();
        if (dto.getBrandId() != null) {
            brand = brandRepository.findById(dto.getBrandId()).orElse(brand);
        } else if (dto.getBrandName() != null && !dto.getBrandName().trim().isEmpty()) {
            brand = brandRepository.findByNameIgnoreCase(dto.getBrandName().trim())
                    .orElseGet(() -> {
                        Brand newBrand = new Brand();
                        newBrand.setName(dto.getBrandName().trim());
                        newBrand.setCountry("International");
                        return brandRepository.save(newBrand);
                    });
        }

        car.setName(dto.getName());
        car.setBrand(brand);
        car.setRegistrationNumber(dto.getRegistrationNumber());
        if (dto.getCarType() != null) {
            car.setCarType(dto.getCarType());
        }
        car.setModelYear(dto.getModelYear());
        car.setColor(dto.getColor());
        car.setTransmission(dto.getTransmission());
        car.setFuelType(dto.getFuelType());
        car.setSeatingCapacity(dto.getSeatingCapacity());
        car.setPricePerDay(dto.getPricePerDay());
        car.setDescription(dto.getDescription());
        car.setImageUrl(dto.getImageUrl());
        if (dto.getAvailable() != null) {
            car.setAvailable(dto.getAvailable());
        }

        Car updated = carRepository.save(car);
        return carService.mapToDto(updated);
    }

    @Transactional
    public CarDto toggleCarStatusForOwner(String ownerEmail, Long carId) {
        User owner = getAuthenticatedOwner(ownerEmail);

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));

        if (car.getGarage() == null || !car.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to modify this car.");
        }
        requireNotSuspended(car.getGarage(), "change vehicle availability");

        car.setAvailable(!Boolean.TRUE.equals(car.getAvailable()));
        Car updated = carRepository.save(car);
        return carService.mapToDto(updated);
    }

    @Transactional
    public void deleteCarForOwner(String ownerEmail, Long carId) {
        User owner = getAuthenticatedOwner(ownerEmail);

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));

        if (car.getGarage() == null || !car.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to delete this car.");
        }
        requireNotSuspended(car.getGarage(), "delete vehicles");

        long bookingCount = bookingRepository.countByCarId(carId);
        if (bookingCount > 0) {
            // Safely de-activate rather than physical deletion to preserve historical receipts and analytics
            car.setAvailable(false);
            carRepository.save(car);
        } else {
            carRepository.delete(car);
        }
    }

    // ==========================================
    // 3. BOOKINGS MANAGEMENT & CONFLICT CHECK
    // ==========================================
    public List<BookingResponse> getOwnerBookings(String ownerEmail, Booking.BookingStatus status, String search) {
        User owner = getAuthenticatedOwner(ownerEmail);

        List<Booking> bookings;
        if (status != null) {
            bookings = bookingRepository.findByGarageOwnerIdAndStatusOrderByCreatedAtDesc(owner.getId(), status);
        } else {
            bookings = bookingRepository.findByGarageOwnerIdOrderByCreatedAtDesc(owner.getId());
        }

        return bookings.stream()
                .filter(b -> {
                    if (search == null || search.trim().isEmpty()) return true;
                    String s = search.toLowerCase();
                    return (b.getUser() != null && b.getUser().getName().toLowerCase().contains(s)) ||
                           (b.getCar() != null && b.getCar().getName().toLowerCase().contains(s)) ||
                           (String.valueOf(b.getId()).contains(s));
                })
                .map(bookingService::mapToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse getOwnerBookingById(String ownerEmail, Long bookingId) {
        User owner = getAuthenticatedOwner(ownerEmail);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (booking.getGarage() == null || !booking.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to view this booking.");
        }

        return bookingService.mapToResponse(booking);
    }

    @Transactional
    public BookingResponse approveBooking(String ownerEmail, Long bookingId) {
        User owner = getAuthenticatedOwner(ownerEmail);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (booking.getGarage() == null || !booking.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to approve this booking.");
        }
        requireNotSuspended(booking.getGarage(), "approve booking requests");

        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new BadRequestException("Only bookings in PENDING status can be approved. Current status: " + booking.getStatus());
        }

        // Strict Conflict Check: Verify no approved booking overlaps on this vehicle
        boolean hasConflict = bookingRepository.hasOverlappingApprovedBookingsExcludingId(
                booking.getCar().getId(),
                booking.getFromDate(),
                booking.getToDate(),
                booking.getId()
        );

        if (hasConflict) {
            throw new BadRequestException("Booking conflict! This vehicle already has an approved reservation overlapping with " +
                    booking.getFromDate() + " to " + booking.getToDate() + ". Please resolve the conflict or reject this request.");
        }

        booking.setStatus(Booking.BookingStatus.APPROVED);
        Booking updated = bookingRepository.save(booking);
        return bookingService.mapToResponse(updated);
    }

    @Transactional
    public BookingResponse rejectBooking(String ownerEmail, Long bookingId) {
        User owner = getAuthenticatedOwner(ownerEmail);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (booking.getGarage() == null || !booking.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to reject this booking.");
        }

        if (booking.getStatus() != Booking.BookingStatus.PENDING && booking.getStatus() != Booking.BookingStatus.APPROVED) {
            throw new BadRequestException("Cannot reject booking with current status: " + booking.getStatus());
        }

        booking.setStatus(Booking.BookingStatus.REJECTED);
        Booking updated = bookingRepository.save(booking);
        return bookingService.mapToResponse(updated);
    }

    @Transactional
    public BookingResponse updateBookingStatus(String ownerEmail, Long bookingId, Booking.BookingStatus status) {
        if (status == Booking.BookingStatus.APPROVED) {
            return approveBooking(ownerEmail, bookingId);
        } else if (status == Booking.BookingStatus.REJECTED) {
            return rejectBooking(ownerEmail, bookingId);
        }

        User owner = getAuthenticatedOwner(ownerEmail);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (booking.getGarage() == null || !booking.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to manage this booking.");
        }

        booking.setStatus(status);
        if (status == Booking.BookingStatus.COMPLETED && booking.getPaymentStatus() == Booking.PaymentStatus.PENDING) {
            booking.setPaymentStatus(Booking.PaymentStatus.PAID);
        }
        Booking updated = bookingRepository.save(booking);
        return bookingService.mapToResponse(updated);
    }

    // ==========================================
    // 4. CALENDAR & AVAILABILITY TIMELINE
    // ==========================================
    public List<OwnerCalendarEventDto> getOwnerCalendar(String ownerEmail) {
        User owner = getAuthenticatedOwner(ownerEmail);
        List<Car> cars = carRepository.findByGarageOwnerId(owner.getId());

        List<OwnerCalendarEventDto> eventList = new ArrayList<>();
        for (Car car : cars) {
            OwnerCalendarEventDto dto = new OwnerCalendarEventDto(
                    car.getId(),
                    car.getName(),
                    car.getBrand() != null ? car.getBrand().getName() : "Luxury",
                    car.getRegistrationNumber(),
                    car.getImageUrl(),
                    car.getAvailable()
            );

            List<Booking> carBookings = bookingRepository.findByCarIdOrderByCreatedAtDesc(car.getId());
            List<OwnerCalendarEventDto.CalendarBookingSlot> slots = carBookings.stream()
                    .filter(b -> b.getStatus() != Booking.BookingStatus.REJECTED && b.getStatus() != Booking.BookingStatus.CANCELLED)
                    .map(b -> new OwnerCalendarEventDto.CalendarBookingSlot(
                            b.getId(),
                            b.getUser() != null ? b.getUser().getId() : null,
                            b.getUser() != null ? b.getUser().getName() : "Customer",
                            b.getUser() != null ? b.getUser().getEmail() : "",
                            b.getUser() != null ? b.getUser().getPhone() : "",
                            b.getFromDate(),
                            b.getToDate(),
                            b.getDays(),
                            b.getTotalPrice(),
                            b.getStatus(),
                            b.getPaymentStatus(),
                            b.getPickupLocation(),
                            b.getReturnLocation()
                    ))
                    .collect(Collectors.toList());

            dto.setBookings(slots);
            eventList.add(dto);
        }

        return eventList;
    }

    // ==========================================
    // 5. REVENUE & SETTLEMENT LEDGER
    // ==========================================
    public OwnerRevenueDto getOwnerRevenue(String ownerEmail) {
        User owner = getAuthenticatedOwner(ownerEmail);

        BigDecimal totalGross = bookingRepository.calculateOwnerRevenue(owner.getId());
        totalGross = totalGross != null ? totalGross : BigDecimal.ZERO;
        BigDecimal platformFee = totalGross.multiply(BigDecimal.valueOf(0.15)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal netEarnings = totalGross.subtract(platformFee).setScale(2, RoundingMode.HALF_UP);

        LocalDate now = LocalDate.now();
        LocalDate startOfMonth = now.with(TemporalAdjusters.firstDayOfMonth());
        LocalDate endOfMonth = now.with(TemporalAdjusters.lastDayOfMonth());
        BigDecimal monthlyGross = bookingRepository.calculateOwnerRevenueInPeriod(owner.getId(), startOfMonth, endOfMonth);
        monthlyGross = monthlyGross != null ? monthlyGross : BigDecimal.ZERO;
        BigDecimal monthlyNet = monthlyGross.multiply(BigDecimal.valueOf(0.85)).setScale(2, RoundingMode.HALF_UP);

        LocalDate startOfWeek = now.minusDays(now.getDayOfWeek().getValue() - 1);
        LocalDate endOfWeek = startOfWeek.plusDays(6);
        BigDecimal weeklyGross = bookingRepository.calculateOwnerRevenueInPeriod(owner.getId(), startOfWeek, endOfWeek);
        weeklyGross = weeklyGross != null ? weeklyGross : BigDecimal.ZERO;
        BigDecimal weeklyNet = weeklyGross.multiply(BigDecimal.valueOf(0.85)).setScale(2, RoundingMode.HALF_UP);

        long completedCount = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.COMPLETED);
        long activeCount = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.APPROVED);

        // Per-car revenue summary
        List<Car> cars = carRepository.findByGarageOwnerId(owner.getId());
        List<OwnerRevenueDto.CarRevenueSummary> carSummaries = new ArrayList<>();

        for (Car car : cars) {
            List<Booking> carBookings = bookingRepository.findByCarIdOrderByCreatedAtDesc(car.getId());
            long totalBookings = carBookings.size();
            long completedBookings = carBookings.stream().filter(b -> b.getStatus() == Booking.BookingStatus.COMPLETED).count();

            BigDecimal carGross = carBookings.stream()
                    .filter(b -> b.getStatus() == Booking.BookingStatus.APPROVED || b.getStatus() == Booking.BookingStatus.COMPLETED)
                    .map(Booking::getTotalPrice)
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal carNet = carGross.multiply(BigDecimal.valueOf(0.85)).setScale(2, RoundingMode.HALF_UP);

            carSummaries.add(new OwnerRevenueDto.CarRevenueSummary(
                    car.getId(),
                    car.getName(),
                    car.getBrand() != null ? car.getBrand().getName() : "Standard",
                    car.getRegistrationNumber(),
                    car.getImageUrl(),
                    totalBookings,
                    completedBookings,
                    carGross,
                    carNet
            ));
        }

        // Sort cars by gross revenue descending
        carSummaries.sort((a, b) -> b.getGrossRevenue().compareTo(a.getGrossRevenue()));

        // Monthly trends for the last 6 months
        List<Booking> allOwnerBookings = bookingRepository.findByGarageOwnerIdOrderByCreatedAtDesc(owner.getId());
        List<OwnerRevenueDto.MonthlyRevenueTrend> trends = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            LocalDate target = now.minusMonths(i);
            LocalDate mStart = target.with(TemporalAdjusters.firstDayOfMonth());
            LocalDate mEnd = target.with(TemporalAdjusters.lastDayOfMonth());
            BigDecimal mGross = bookingRepository.calculateOwnerRevenueInPeriod(owner.getId(), mStart, mEnd);
            mGross = mGross != null ? mGross : BigDecimal.ZERO;
            BigDecimal mNet = mGross.multiply(BigDecimal.valueOf(0.85)).setScale(2, RoundingMode.HALF_UP);
            long mCount = allOwnerBookings.stream()
                    .filter(b -> b.getFromDate() != null && !b.getFromDate().isBefore(mStart) && !b.getFromDate().isAfter(mEnd))
                    .count();

            String monthLabel = target.getMonth().name().substring(0, 3) + " " + target.getYear();
            trends.add(new OwnerRevenueDto.MonthlyRevenueTrend(monthLabel, mGross, mNet, mCount));
        }

        OwnerRevenueDto dto = new OwnerRevenueDto();
        dto.setTotalRevenue(totalGross);
        dto.setPlatformFee(platformFee);
        dto.setNetEarnings(netEarnings);
        dto.setMonthlyRevenue(monthlyGross);
        dto.setMonthlyNet(monthlyNet);
        dto.setWeeklyRevenue(weeklyGross);
        dto.setWeeklyNet(weeklyNet);
        dto.setCompletedRentals(completedCount);
        dto.setActiveRentals(activeCount);
        dto.setCarRevenueList(carSummaries);
        dto.setMonthlyTrends(trends);

        return dto;
    }

    // ==========================================
    // 6. OWNER ANALYTICS
    // ==========================================
    public OwnerAnalyticsDto getOwnerAnalytics(String ownerEmail) {
        User owner = getAuthenticatedOwner(ownerEmail);

        List<Car> cars = carRepository.findByGarageOwnerId(owner.getId());
        long totalCars = cars.size();
        long activeCars = cars.stream().filter(c -> Boolean.TRUE.equals(c.getAvailable())).count();
        long inactiveCars = totalCars - activeCars;

        long totalBookings = bookingRepository.countByGarageOwnerId(owner.getId());
        long pendingBookings = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.PENDING);
        long approvedBookings = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.APPROVED);
        long completedBookings = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.COMPLETED);
        long cancelledBookings = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.CANCELLED);
        long rejectedBookings = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.REJECTED);

        LocalDate today = LocalDate.now();
        long rentedCarsToday = cars.stream()
                .filter(c -> c.getId() != null && bookingRepository.hasOverlappingBookings(c.getId(), today, today))
                .count();
        double utilizationRate = totalCars > 0 ? ((double) rentedCarsToday / totalCars) * 100 : 0.0;
        double approvalRate = totalBookings > 0 ? ((double) (approvedBookings + completedBookings) / totalBookings) * 100 : 0.0;
        double completionRate = (approvedBookings + completedBookings) > 0 ? ((double) completedBookings / (approvedBookings + completedBookings)) * 100 : 0.0;

        BigDecimal grossRevenue = bookingRepository.calculateOwnerRevenue(owner.getId());
        grossRevenue = grossRevenue != null ? grossRevenue : BigDecimal.ZERO;
        BigDecimal netEarnings = grossRevenue.multiply(BigDecimal.valueOf(0.85)).setScale(2, RoundingMode.HALF_UP);

        long settledBookings = approvedBookings + completedBookings;
        BigDecimal avgValue = settledBookings > 0
                ? grossRevenue.divide(BigDecimal.valueOf(settledBookings), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        // Top rented and highest revenue cars
        String mostRented = "None";
        long maxRentedCount = 0;
        String highestRevCar = "None";
        BigDecimal maxRev = BigDecimal.ZERO;

        for (Car car : cars) {
            List<Booking> cBookings = bookingRepository.findByCarIdOrderByCreatedAtDesc(car.getId());
            long count = cBookings.size();
            if (count > maxRentedCount) {
                maxRentedCount = count;
                mostRented = car.getName();
            }

            BigDecimal rev = cBookings.stream()
                    .filter(b -> b.getStatus() == Booking.BookingStatus.APPROVED || b.getStatus() == Booking.BookingStatus.COMPLETED)
                    .map(Booking::getTotalPrice)
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            if (rev.compareTo(maxRev) > 0) {
                maxRev = rev;
                highestRevCar = car.getName();
            }
        }

        OwnerAnalyticsDto dto = new OwnerAnalyticsDto();
        dto.setTotalCars(totalCars);
        dto.setActiveCars(activeCars);
        dto.setInactiveCars(inactiveCars);
        dto.setTotalBookings(totalBookings);
        dto.setPendingBookings(pendingBookings);
        dto.setApprovedBookings(approvedBookings);
        dto.setCompletedBookings(completedBookings);
        dto.setCancelledBookings(cancelledBookings);
        dto.setRejectedBookings(rejectedBookings);
        dto.setUtilizationRate(Math.round(utilizationRate * 10.0) / 10.0);
        dto.setApprovalRate(Math.round(approvalRate * 10.0) / 10.0);
        dto.setCompletionRate(Math.round(completionRate * 10.0) / 10.0);
        dto.setTotalGrossRevenue(grossRevenue);
        dto.setTotalNetEarnings(netEarnings);
        dto.setAverageBookingValue(avgValue);
        dto.setMostRentedCar(mostRented);
        dto.setMostRentedCarBookings(maxRentedCount);
        dto.setHighestRevenueCar(highestRevCar);
        dto.setHighestRevenueCarAmount(maxRev);

        return dto;
    }

    // ==========================================
    // 7. OWNER PROFILE
    // ==========================================
    public UserDto getOwnerProfile(String ownerEmail) {
        User owner = getAuthenticatedOwner(ownerEmail);
        return new UserDto(
                owner.getId(),
                owner.getName(),
                owner.getEmail(),
                owner.getPhone(),
                owner.getAddress(),
                owner.getRole(),
                owner.getCreatedAt()
        );
    }

    @Transactional
    public UserDto updateOwnerProfile(String ownerEmail, UserDto updateDto) {
        User owner = getAuthenticatedOwner(ownerEmail);

        if (updateDto.getName() != null && !updateDto.getName().trim().isEmpty()) {
            owner.setName(updateDto.getName());
        }
        if (updateDto.getPhone() != null) {
            owner.setPhone(updateDto.getPhone());
        }
        if (updateDto.getAddress() != null) {
            owner.setAddress(updateDto.getAddress());
        }
        // Note: Role cannot be altered by Owner to prevent escalation to ROLE_ADMIN

        User saved = userRepository.save(owner);
        return new UserDto(
                saved.getId(),
                saved.getName(),
                saved.getEmail(),
                saved.getPhone(),
                saved.getAddress(),
                saved.getRole(),
                saved.getCreatedAt()
        );
    }

    // ==========================================
    // 8. OWNER DASHBOARD KPI STATS
    // ==========================================
    public OwnerDashboardStatsDto getOwnerDashboardStats(String ownerEmail) {
        User owner = getAuthenticatedOwner(ownerEmail);
        Garage garage = garageRepository.findFirstByOwnerId(owner.getId()).orElse(null);

        List<Car> cars = carRepository.findByGarageOwnerId(owner.getId());
        long totalCars = cars.size();
        long availableCars = cars.stream().filter(c -> Boolean.TRUE.equals(c.getAvailable())).count();

        long totalBookings = bookingRepository.countByGarageOwnerId(owner.getId());
        long pendingBookings = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.PENDING);
        long activeBookings = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.APPROVED);
        BigDecimal grossRevenue = bookingRepository.calculateOwnerRevenue(owner.getId());
        grossRevenue = grossRevenue != null ? grossRevenue : BigDecimal.ZERO;
        BigDecimal platformFee = grossRevenue.multiply(BigDecimal.valueOf(0.15)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal netEarnings = grossRevenue.subtract(platformFee).setScale(2, RoundingMode.HALF_UP);

        OwnerDashboardStatsDto dto = new OwnerDashboardStatsDto(
                garage != null ? garage.getId() : null,
                garage != null ? garage.getName() : "No Garage Registered",
                garage != null ? garage.getStatus().name() : "UNREGISTERED",
                totalCars,
                availableCars,
                totalBookings,
                pendingBookings,
                activeBookings,
                grossRevenue
        );
        dto.setNetEarnings(netEarnings);
        dto.setPlatformFee(platformFee);
        return dto;
    }
}
