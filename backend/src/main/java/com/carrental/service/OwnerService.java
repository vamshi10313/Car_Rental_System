package com.carrental.service;

import com.carrental.dto.BookingResponse;
import com.carrental.dto.CarDto;
import com.carrental.dto.GarageDto;
import com.carrental.dto.GarageRequest;
import com.carrental.dto.OwnerDashboardStatsDto;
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
import java.util.List;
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

    public GarageDto getOwnerGarage(String ownerEmail) {
        return garageService.getGarageByOwnerEmail(ownerEmail);
    }

    @Transactional
    public GarageDto registerOrUpdateGarage(String ownerEmail, GarageRequest request) {
        return garageService.createOrUpdateOwnerGarage(ownerEmail, request);
    }

    public List<CarDto> getOwnerCars(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + ownerEmail));
        return carRepository.findByGarageOwnerId(owner.getId()).stream()
                .map(carService::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public CarDto createCarForOwner(String ownerEmail, CarDto dto) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + ownerEmail));

        Garage garage = garageRepository.findFirstByOwnerId(owner.getId())
                .orElseThrow(() -> new BadRequestException("You must register a garage before adding cars to your fleet."));

        Brand brand = brandRepository.findById(dto.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + dto.getBrandId()));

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
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + ownerEmail));

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));

        if (car.getGarage() == null || !car.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to edit this car.");
        }

        Brand brand = brandRepository.findById(dto.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + dto.getBrandId()));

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
    public void deleteCarForOwner(String ownerEmail, Long carId) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + ownerEmail));

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));

        if (car.getGarage() == null || !car.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to delete this car.");
        }

        carRepository.delete(car);
    }

    public List<BookingResponse> getOwnerBookings(String ownerEmail, Booking.BookingStatus status) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + ownerEmail));

        List<Booking> bookings;
        if (status != null) {
            bookings = bookingRepository.findByGarageOwnerIdAndStatusOrderByCreatedAtDesc(owner.getId(), status);
        } else {
            bookings = bookingRepository.findByGarageOwnerIdOrderByCreatedAtDesc(owner.getId());
        }

        return bookings.stream()
                .map(bookingService::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse updateBookingStatus(String ownerEmail, Long bookingId, Booking.BookingStatus status) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + ownerEmail));

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (booking.getGarage() == null || !booking.getGarage().getOwner().getId().equals(owner.getId())) {
            throw new BadRequestException("You are not authorized to manage this booking.");
        }

        booking.setStatus(status);
        if (status == Booking.BookingStatus.APPROVED && booking.getPaymentStatus() == Booking.PaymentStatus.PENDING) {
            // Can remain pending or processed
        }
        Booking updated = bookingRepository.save(booking);
        return bookingService.mapToResponse(updated);
    }

    public OwnerDashboardStatsDto getOwnerDashboardStats(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + ownerEmail));

        Garage garage = garageRepository.findFirstByOwnerId(owner.getId()).orElse(null);

        List<Car> cars = carRepository.findByGarageOwnerId(owner.getId());
        long totalCars = cars.size();
        long availableCars = cars.stream().filter(c -> Boolean.TRUE.equals(c.getAvailable())).count();

        long totalBookings = bookingRepository.countByGarageOwnerId(owner.getId());
        long pendingBookings = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.PENDING);
        long activeBookings = bookingRepository.countByGarageOwnerIdAndStatus(owner.getId(), Booking.BookingStatus.APPROVED);
        BigDecimal totalRevenue = bookingRepository.calculateOwnerRevenue(owner.getId());

        return new OwnerDashboardStatsDto(
                garage != null ? garage.getId() : null,
                garage != null ? garage.getName() : "No Garage Registered",
                garage != null ? garage.getStatus().name() : "UNREGISTERED",
                totalCars,
                availableCars,
                totalBookings,
                pendingBookings,
                activeBookings,
                totalRevenue != null ? totalRevenue : BigDecimal.ZERO
        );
    }
}
