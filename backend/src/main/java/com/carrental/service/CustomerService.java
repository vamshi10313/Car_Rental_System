package com.carrental.service;

import com.carrental.dto.*;
import com.carrental.entity.*;
import com.carrental.exception.BadRequestException;
import com.carrental.exception.ResourceNotFoundException;
import com.carrental.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CustomerService {

    private final UserRepository userRepository;
    private final CarRepository carRepository;
    private final GarageRepository garageRepository;
    private final BookingRepository bookingRepository;
    private final FavoriteRepository favoriteRepository;
    private final CarService carService;
    private final BookingService bookingService;

    public CustomerService(UserRepository userRepository,
            CarRepository carRepository,
            GarageRepository garageRepository,
            BookingRepository bookingRepository,
            FavoriteRepository favoriteRepository,
            CarService carService,
            BookingService bookingService) {
        this.userRepository = userRepository;
        this.carRepository = carRepository;
        this.garageRepository = garageRepository;
        this.bookingRepository = bookingRepository;
        this.favoriteRepository = favoriteRepository;
        this.carService = carService;
        this.bookingService = bookingService;
    }

    private User getAuthenticatedCustomer(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Customer account not found with email: " + email));
    }

    // ==========================================
    // 1. DASHBOARD & OVERVIEW
    // ==========================================
    public CustomerDashboardDto getCustomerDashboard(String userEmail) {
        User customer = getAuthenticatedCustomer(userEmail);
        LocalDate today = LocalDate.now();

        CustomerDashboardDto dto = new CustomerDashboardDto();
        dto.setPendingBookingsCount(
                bookingRepository.countByUserIdAndStatus(customer.getId(), Booking.BookingStatus.PENDING));
        dto.setCompletedRentalsCount(
                bookingRepository.countByUserIdAndStatus(customer.getId(), Booking.BookingStatus.COMPLETED));
        dto.setTotalSpent(bookingRepository.calculateCustomerTotalSpent(customer.getId()));
        dto.setFavoritesCount(favoriteRepository.countByUserId(customer.getId()));

        List<Booking> upcoming = bookingRepository.findUpcomingByUserId(customer.getId(), today);
        dto.setUpcomingRentalsCount(upcoming.size());

        List<Booking> recent = bookingRepository.findByUserIdOrderByCreatedAtDesc(customer.getId());
        dto.setRecentBookings(recent.stream().limit(5).map(bookingService::mapToResponse).collect(Collectors.toList()));

        // Recommended cars (from verified approved garages)
        List<Car> topCars = carRepository.findTop6ByAvailableTrueOrderByIdDesc();
        dto.setRecommendedCars(topCars.stream()
                .filter(c -> Boolean.TRUE.equals(c.getAvailable()) && c.getGarage() != null
                        && c.getGarage().getStatus() == Garage.GarageStatus.APPROVED)
                .map(carService::mapToDto)
                .collect(Collectors.toList()));

        // Favorite cars
        List<Favorite> favorites = favoriteRepository.findByUserIdOrderByCreatedAtDesc(customer.getId());
        dto.setFavoriteCars(favorites.stream()
                .limit(6)
                .map(f -> carService.mapToDto(f.getCar()))
                .collect(Collectors.toList()));

        return dto;
    }

    // ==========================================
    // 2. FLEET BROWSING & ADVANCED SEARCH
    // ==========================================
    public List<CarDto> getAvailableCars(String city,
            String brand,
            String carType,
            String fuelType,
            String transmission,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer seats,
            LocalDate fromDate,
            LocalDate toDate,
            String search) {
        List<Car> allCars = carRepository.findAll();

        return allCars.stream()
                // Verified garage only
                .filter(c -> c.getGarage() != null && c.getGarage().getStatus() == Garage.GarageStatus.APPROVED)
                // Active vehicle
                .filter(c -> Boolean.TRUE.equals(c.getAvailable()))
                // City filter
                .filter(c -> {
                    if (city == null || city.trim().isEmpty() || city.equalsIgnoreCase("All Cities"))
                        return true;
                    return c.getGarage().getCity() != null && c.getGarage().getCity().equalsIgnoreCase(city.trim());
                })
                // Brand filter (matches either brand name or brand ID)
                .filter(c -> {
                    if (brand == null || brand.trim().isEmpty() || brand.equalsIgnoreCase("All Brands"))
                        return true;
                    String b = brand.trim();
                    return c.getBrand() != null && (
                            (c.getBrand().getName() != null && c.getBrand().getName().equalsIgnoreCase(b)) ||
                            String.valueOf(c.getBrand().getId()).equals(b)
                    );
                })
                // Car type filter
                .filter(c -> {
                    if (carType == null || carType.trim().isEmpty() || carType.equalsIgnoreCase("ALL"))
                        return true;
                    return c.getCarType() != null && c.getCarType().name().equalsIgnoreCase(carType.trim());
                })
                // Fuel type filter
                .filter(c -> {
                    if (fuelType == null || fuelType.trim().isEmpty() || fuelType.equalsIgnoreCase("ALL"))
                        return true;
                    return c.getFuelType() != null && c.getFuelType().name().equalsIgnoreCase(fuelType.trim());
                })
                // Transmission filter
                .filter(c -> {
                    if (transmission == null || transmission.trim().isEmpty() || transmission.equalsIgnoreCase("ALL"))
                        return true;
                    return c.getTransmission() != null
                            && c.getTransmission().name().equalsIgnoreCase(transmission.trim());
                })
                // Min Price
                .filter(c -> {
                    if (minPrice == null)
                        return true;
                    return c.getPricePerDay() != null && c.getPricePerDay().compareTo(minPrice) >= 0;
                })
                // Max Price
                .filter(c -> {
                    if (maxPrice == null)
                        return true;
                    return c.getPricePerDay() != null && c.getPricePerDay().compareTo(maxPrice) <= 0;
                })
                // Seats
                .filter(c -> {
                    if (seats == null)
                        return true;
                    return c.getSeatingCapacity() != null && c.getSeatingCapacity() >= seats;
                })
                // Keyword Search
                .filter(c -> {
                    if (search == null || search.trim().isEmpty())
                        return true;
                    String s = search.toLowerCase();
                    return (c.getName() != null && c.getName().toLowerCase().contains(s)) ||
                            (c.getBrand() != null && c.getBrand().getName().toLowerCase().contains(s)) ||
                            (c.getDescription() != null && c.getDescription().toLowerCase().contains(s)) ||
                            (c.getGarage() != null && c.getGarage().getName() != null
                                    && c.getGarage().getName().toLowerCase().contains(s));
                })
                // Date Availability Conflict Check
                .filter(c -> {
                    if (fromDate != null && toDate != null) {
                        return !bookingRepository.hasOverlappingBookings(c.getId(), fromDate, toDate);
                    }
                    return true;
                })
                .map(carService::mapToDto)
                .collect(Collectors.toList());
    }

    public CarDto getCarDetails(String userEmail, Long carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));

        CarDto dto = carService.mapToDto(car);

        // Load active booked date ranges
        List<Booking> activeBookings = bookingRepository.findActiveBookingsForCar(carId, LocalDate.now());
        List<BookedRangeDto> bookedRanges = activeBookings.stream()
                .map(b -> new BookedRangeDto(b.getFromDate(), b.getToDate(),
                        b.getStatus() != null ? b.getStatus().name() : "BOOKED"))
                .collect(Collectors.toList());
        dto.setBookedDateRanges(bookedRanges);

        return dto;
    }

    // ==========================================
    // 3. SERVER-SIDE AVAILABILITY VALIDATION
    // ==========================================
    public AvailabilityCheckResponse checkCarAvailability(AvailabilityCheckRequest request) {
        Car car = carRepository.findById(request.getCarId())
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + request.getCarId()));

        if (!Boolean.TRUE.equals(car.getAvailable())) {
            return new AvailabilityCheckResponse(false, "This vehicle is currently marked as unavailable for rent.", 0,
                    car.getPricePerDay(), BigDecimal.ZERO);
        }

        if (car.getGarage() == null || car.getGarage().getStatus() != Garage.GarageStatus.APPROVED) {
            String reason = (car.getGarage() != null && car.getGarage().getStatus() == Garage.GarageStatus.SUSPENDED)
                    ? "The garage hosting this vehicle is currently suspended."
                    : "The garage hosting this vehicle is currently pending verification.";
            return new AvailabilityCheckResponse(false, reason, 0, car.getPricePerDay(), BigDecimal.ZERO);
        }

        LocalDate today = LocalDate.now();
        if (request.getFromDate().isBefore(today)) {
            return new AvailabilityCheckResponse(false, "Pickup date cannot be in the past.", 0, car.getPricePerDay(),
                    BigDecimal.ZERO);
        }

        if (request.getToDate().isBefore(request.getFromDate())) {
            return new AvailabilityCheckResponse(false, "Return date cannot be before pickup date.", 0,
                    car.getPricePerDay(), BigDecimal.ZERO);
        }

        boolean hasConflict = bookingRepository.hasOverlappingBookings(car.getId(), request.getFromDate(),
                request.getToDate());
        if (hasConflict) {
            return new AvailabilityCheckResponse(false,
                    "Selected vehicle has an existing reservation during these dates.", 0, car.getPricePerDay(),
                    BigDecimal.ZERO);
        }

        long daysBetween = ChronoUnit.DAYS.between(request.getFromDate(), request.getToDate());
        int days = (int) Math.max(1, daysBetween);
        BigDecimal total = car.getPricePerDay().multiply(BigDecimal.valueOf(days));

        return new AvailabilityCheckResponse(true, "Vehicle is available for your selected dates!", days,
                car.getPricePerDay(), total);
    }

    // ==========================================
    // 4. BOOKINGS LIFECYCLE
    // ==========================================
    @Transactional
    public BookingResponse createBooking(String userEmail, BookingRequest request) {
        User customer = getAuthenticatedCustomer(userEmail);

        Car car = carRepository.findById(request.getCarId())
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + request.getCarId()));

        if (!Boolean.TRUE.equals(car.getAvailable())) {
            throw new BadRequestException("Vehicle is currently marked as inactive or unavailable.");
        }

        if (car.getGarage() == null || car.getGarage().getStatus() != Garage.GarageStatus.APPROVED) {
            String msg = (car.getGarage() != null && car.getGarage().getStatus() == Garage.GarageStatus.SUSPENDED)
                    ? "This rental garage is currently suspended and cannot accept new bookings."
                    : "Vehicle belongs to an unverified rental shop.";
            throw new BadRequestException(msg);
        }

        LocalDate today = LocalDate.now();
        if (request.getFromDate().isBefore(today)) {
            throw new BadRequestException("Pickup date cannot be in the past.");
        }

        if (request.getToDate().isBefore(request.getFromDate())) {
            throw new BadRequestException("Return date cannot be earlier than pickup date.");
        }

        boolean hasOverlap = bookingRepository.hasOverlappingBookings(car.getId(), request.getFromDate(),
                request.getToDate());
        if (hasOverlap) {
            throw new BadRequestException(
                    "This vehicle already has a confirmed or pending booking overlapping with your chosen dates.");
        }

        long daysBetween = ChronoUnit.DAYS.between(request.getFromDate(), request.getToDate());
        int days = (int) Math.max(1, daysBetween);
        BigDecimal authoritativeTotal = car.getPricePerDay().multiply(BigDecimal.valueOf(days));

        Booking booking = new Booking();
        booking.setUser(customer);
        booking.setCar(car);
        booking.setGarage(car.getGarage());
        booking.setFromDate(request.getFromDate());
        booking.setToDate(request.getToDate());
        booking.setDays(days);
        booking.setTotalPrice(authoritativeTotal);
        booking.setStatus(Booking.BookingStatus.PENDING);
        booking.setPaymentStatus(Booking.PaymentStatus.PENDING);
        booking.setPickupLocation(
                request.getPickupLocation() != null ? request.getPickupLocation() : car.getGarage().getAddress());
        booking.setReturnLocation(
                request.getReturnLocation() != null ? request.getReturnLocation() : car.getGarage().getAddress());
        booking.setNotes(request.getNotes());

        Booking saved = bookingRepository.save(booking);
        return bookingService.mapToResponse(saved);
    }

    public List<BookingResponse> getMyBookings(String userEmail, Booking.BookingStatus status, String search) {
        User customer = getAuthenticatedCustomer(userEmail);
        List<Booking> bookings = bookingRepository.findByUserIdOrderByCreatedAtDesc(customer.getId());

        return bookings.stream()
                .filter(b -> {
                    if (status == null)
                        return true;
                    return b.getStatus() == status;
                })
                .filter(b -> {
                    if (search == null || search.trim().isEmpty())
                        return true;
                    String s = search.toLowerCase();
                    String carName = b.getCar() != null
                            ? (b.getCar().getBrand() != null ? b.getCar().getBrand().getName() + " " : "")
                                    + b.getCar().getName()
                            : "";
                    String garageName = b.getGarage() != null ? b.getGarage().getName() : "";
                    return carName.toLowerCase().contains(s) ||
                            garageName.toLowerCase().contains(s) ||
                            String.valueOf(b.getId()).contains(s);
                })
                .map(bookingService::mapToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse getBookingById(String userEmail, Long bookingId) {
        User customer = getAuthenticatedCustomer(userEmail);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking record not found with id: " + bookingId));

        if (!booking.getUser().getId().equals(customer.getId()) && customer.getRole() != User.Role.ROLE_ADMIN) {
            throw new BadRequestException("You are not authorized to view this booking record.");
        }

        return bookingService.mapToResponse(booking);
    }

    @Transactional
    public BookingResponse cancelBooking(String userEmail, Long bookingId) {
        User customer = getAuthenticatedCustomer(userEmail);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (!booking.getUser().getId().equals(customer.getId())) {
            throw new BadRequestException("You are not authorized to cancel this booking.");
        }

        if (booking.getStatus() == Booking.BookingStatus.CANCELLED
                || booking.getStatus() == Booking.BookingStatus.COMPLETED
                || booking.getStatus() == Booking.BookingStatus.REJECTED) {
            throw new BadRequestException("Cannot cancel booking with current status: " + booking.getStatus());
        }

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        if (booking.getPaymentStatus() == Booking.PaymentStatus.PAID) {
            booking.setPaymentStatus(Booking.PaymentStatus.REFUNDED);
        }

        Booking updated = bookingRepository.save(booking);
        return bookingService.mapToResponse(updated);
    }

    @Transactional
    public BookingResponse payBooking(String userEmail, Long bookingId) {
        User customer = getAuthenticatedCustomer(userEmail);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (!booking.getUser().getId().equals(customer.getId())) {
            throw new BadRequestException("You are not authorized to pay for this booking.");
        }

        if (booking.getStatus() == Booking.BookingStatus.CANCELLED
                || booking.getStatus() == Booking.BookingStatus.REJECTED) {
            throw new BadRequestException("Cannot make payment for a cancelled or rejected booking.");
        }

        booking.setPaymentStatus(Booking.PaymentStatus.PAID);
        Booking updated = bookingRepository.save(booking);
        return bookingService.mapToResponse(updated);
    }

    public List<BookingResponse> getUpcomingRentals(String userEmail) {
        User customer = getAuthenticatedCustomer(userEmail);
        LocalDate today = LocalDate.now();
        List<Booking> upcoming = bookingRepository.findUpcomingByUserId(customer.getId(), today);
        return upcoming.stream().map(bookingService::mapToResponse).collect(Collectors.toList());
    }

    public List<BookingResponse> getBookingHistory(String userEmail, Booking.BookingStatus status) {
        User customer = getAuthenticatedCustomer(userEmail);
        LocalDate today = LocalDate.now();
        List<Booking> history = bookingRepository.findHistoryByUserId(customer.getId(), today);

        return history.stream()
                .filter(b -> {
                    if (status == null)
                        return true;
                    return b.getStatus() == status;
                })
                .map(bookingService::mapToResponse)
                .collect(Collectors.toList());
    }

    // ==========================================
    // 5. FAVORITES MANAGEMENT
    // ==========================================
    public List<CarDto> getFavorites(String userEmail) {
        User customer = getAuthenticatedCustomer(userEmail);
        List<Favorite> favorites = favoriteRepository.findByUserIdOrderByCreatedAtDesc(customer.getId());
        return favorites.stream()
                .map(f -> carService.mapToDto(f.getCar()))
                .collect(Collectors.toList());
    }

    @Transactional
    public void addFavorite(String userEmail, Long carId) {
        User customer = getAuthenticatedCustomer(userEmail);
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));

        if (!favoriteRepository.existsByUserIdAndCarId(customer.getId(), car.getId())) {
            Favorite favorite = new Favorite(customer, car);
            favoriteRepository.save(favorite);
        }
    }

    @Transactional
    public void removeFavorite(String userEmail, Long carId) {
        User customer = getAuthenticatedCustomer(userEmail);
        favoriteRepository.deleteByUserIdAndCarId(customer.getId(), carId);
    }

    // ==========================================
    // 6. CUSTOMER PROFILE
    // ==========================================
    public UserDto getCustomerProfile(String userEmail) {
        User customer = getAuthenticatedCustomer(userEmail);
        return new UserDto(
                customer.getId(),
                customer.getName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getAddress(),
                customer.getRole(),
                customer.getCreatedAt());
    }

    @Transactional
    public UserDto updateCustomerProfile(String userEmail, UserDto updateDto) {
        User customer = getAuthenticatedCustomer(userEmail);

        if (updateDto.getName() != null && !updateDto.getName().trim().isEmpty()) {
            customer.setName(updateDto.getName().trim());
        }
        if (updateDto.getPhone() != null) {
            customer.setPhone(updateDto.getPhone().trim());
        }
        if (updateDto.getAddress() != null) {
            customer.setAddress(updateDto.getAddress().trim());
        }

        User updated = userRepository.save(customer);
        return new UserDto(
                updated.getId(),
                updated.getName(),
                updated.getEmail(),
                updated.getPhone(),
                updated.getAddress(),
                updated.getRole(),
                updated.getCreatedAt());
    }
}
