package com.carrental.fleet.service;

import com.carrental.fleet.client.BookingClient;
import com.carrental.fleet.dto.BookedRangeDto;
import com.carrental.fleet.dto.CarDto;
import com.carrental.fleet.dto.PageResponse;
import com.carrental.fleet.entity.Brand;
import com.carrental.fleet.entity.Car;
import com.carrental.fleet.entity.Favorite;
import com.carrental.fleet.entity.Garage;
import com.carrental.fleet.exception.BadRequestException;
import com.carrental.fleet.exception.ResourceNotFoundException;
import com.carrental.fleet.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class FleetService {

    private static final Logger log = LoggerFactory.getLogger(FleetService.class);

    private final CarRepository carRepository;
    private final BrandRepository brandRepository;
    private final GarageRepository garageRepository;
    private final FavoriteRepository favoriteRepository;
    private final BookingClient bookingClient;

    public FleetService(CarRepository carRepository,
                        BrandRepository brandRepository,
                        GarageRepository garageRepository,
                        FavoriteRepository favoriteRepository,
                        BookingClient bookingClient) {
        this.carRepository = carRepository;
        this.brandRepository = brandRepository;
        this.garageRepository = garageRepository;
        this.favoriteRepository = favoriteRepository;
        this.bookingClient = bookingClient;
    }

    public List<CarDto> getPublicCars(String city, Long garageId, String brand, String carType,
                                      String fuelType, String transmission, BigDecimal minPrice,
                                      BigDecimal maxPrice, Integer seats,
                                      LocalDate fromDate, LocalDate toDate, String search) {
        List<Car> cars = carRepository.findAll(
                CarSpecification.publicCatalogFilter(city, garageId, brand, carType, fuelType,
                        transmission, minPrice, maxPrice, seats, search),
                Sort.by(Sort.Direction.DESC, "id")
        );

        Map<Long, List<BookedRangeDto>> bookedMap = fetchBookedRangesSafely(
                cars.stream().map(Car::getId).collect(Collectors.toList()),
                LocalDate.now()
        );

        LocalDate effectiveTo = toDate != null ? toDate : fromDate;

        return cars.stream()
                .filter(c -> {
                    if (fromDate == null) return true;
                    List<BookedRangeDto> ranges = bookedMap.getOrDefault(c.getId(), List.of());
                    return ranges.stream().noneMatch(r -> !(r.getToDate().isBefore(fromDate) || r.getFromDate().isAfter(effectiveTo)));
                })
                .map(c -> enrichCarDto(c, bookedMap.getOrDefault(c.getId(), List.of()), fromDate, effectiveTo))
                .collect(Collectors.toList());
    }

    public List<CarDto> getFeaturedCars() {
        return getFeaturedCars(null);
    }

    public List<CarDto> getFeaturedCars(String city) {
        List<Car> cars = carRepository.findAll(
                CarSpecification.publicCatalogFilter(city, null, null, null, null, null, null, null, null, null),
                Sort.by(Sort.Direction.DESC, "id")
        ).stream().limit(6).collect(Collectors.toList());
        return enrichCarList(cars);
    }

    public List<CarDto> getCarsByGarage(Long garageId) {
        Garage garage = garageRepository.findById(garageId)
                .orElseThrow(() -> new ResourceNotFoundException("Garage not found with id: " + garageId));
        if (garage.getStatus() != Garage.GarageStatus.APPROVED || Boolean.TRUE.equals(garage.getOwnerBlocked())) {
            throw new ResourceNotFoundException("Garage is currently unavailable");
        }
        List<Car> cars = carRepository.findByGarageIdOrderByCreatedAtDesc(garageId).stream()
                .filter(this::isPubliclyVisible)
                .collect(Collectors.toList());
        return enrichCarList(cars);
    }

    public CarDto getPublicCarById(Long id) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
        if (!isPubliclyVisible(car)) {
            throw new ResourceNotFoundException("This vehicle is currently unavailable");
        }
        List<BookedRangeDto> ranges = fetchBookedRangesSafely(List.of(id), LocalDate.now())
                .getOrDefault(id, List.of());
        return enrichCarDto(car, ranges, null, null);
    }

    public CarDto getCarByIdInternal(Long id) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
        List<BookedRangeDto> ranges = fetchBookedRangesSafely(List.of(id), LocalDate.now())
                .getOrDefault(id, List.of());
        return enrichCarDto(car, ranges, null, null);
    }

    public List<CarDto> getOwnerCars(Long ownerId, String search, Boolean available) {
        List<Car> cars = carRepository.findByGarageOwnerIdOrderByCreatedAtDesc(ownerId).stream()
                .filter(c -> available == null || available.equals(c.getAvailable()))
                .filter(c -> search == null || search.isBlank()
                        || c.getName().toLowerCase().contains(search.trim().toLowerCase())
                        || (c.getRegistrationNumber() != null && c.getRegistrationNumber().toLowerCase().contains(search.trim().toLowerCase())))
                .collect(Collectors.toList());
        return enrichCarList(cars);
    }

    public CarDto getOwnerCarById(Long ownerId, Long carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));
        if (!Objects.equals(car.getGarage().getOwnerId(), ownerId)) {
            throw new AccessDeniedException("You do not own this vehicle");
        }
        return CarDto.fromEntity(car);
    }

    @Transactional
    public CarDto createCarForOwner(Long ownerId, CarDto dto) {
        Garage garage;
        if (dto.getGarageId() != null) {
            garage = garageRepository.findById(dto.getGarageId())
                    .orElseThrow(() -> new ResourceNotFoundException("Garage not found"));
            if (!Objects.equals(garage.getOwnerId(), ownerId)) {
                throw new AccessDeniedException("You do not own the selected garage");
            }
        } else {
            garage = garageRepository.findFirstByOwnerIdOrderByIdAsc(ownerId)
                    .orElseThrow(() -> new BadRequestException("Register a garage before adding vehicles"));
        }

        if (Boolean.TRUE.equals(garage.getOwnerBlocked())) {
            throw new BadRequestException("Your account is blocked from managing vehicles");
        }
        if (garage.getStatus() != Garage.GarageStatus.APPROVED) {
            throw new BadRequestException("Only APPROVED garages can list vehicles. Current status: " + garage.getStatus());
        }

        Brand brand = resolveBrand(dto);
        Car car = applyCarDto(new Car(), dto, brand, garage);
        return CarDto.fromEntity(carRepository.save(car));
    }

    @Transactional
    public CarDto updateCarForOwner(Long ownerId, Long carId, CarDto dto) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));
        if (!Objects.equals(car.getGarage().getOwnerId(), ownerId)) {
            throw new AccessDeniedException("You do not own this vehicle");
        }
        if (Boolean.TRUE.equals(car.getRemovedByAdmin())) {
            throw new BadRequestException("This vehicle was removed by administration and cannot be modified.");
        }
        if (Boolean.TRUE.equals(car.getGarage().getOwnerBlocked()) || car.getGarage().getStatus() == Garage.GarageStatus.SUSPENDED) {
            throw new BadRequestException("Vehicles in a blocked or suspended garage cannot be modified.");
        }
        if (Boolean.TRUE.equals(dto.getAvailable()) && car.getGarage().getStatus() != Garage.GarageStatus.APPROVED) {
            throw new BadRequestException("Only vehicles in an APPROVED garage can be activated.");
        }
        Brand brand = dto.getBrandId() != null ? resolveBrand(dto) : car.getBrand();
        applyCarDto(car, dto, brand, car.getGarage());
        return CarDto.fromEntity(carRepository.save(car));
    }

    @Transactional
    public CarDto toggleCarAvailabilityForOwner(Long ownerId, Long carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));
        if (!Objects.equals(car.getGarage().getOwnerId(), ownerId)) {
            throw new AccessDeniedException("You do not own this vehicle");
        }
        if (Boolean.TRUE.equals(car.getRemovedByAdmin())) {
            throw new BadRequestException("This vehicle was removed by administration and cannot be re-enabled.");
        }
        if (car.getGarage().getStatus() != Garage.GarageStatus.APPROVED || Boolean.TRUE.equals(car.getGarage().getOwnerBlocked())) {
            throw new BadRequestException("Only cars in an approved, unblocked garage can be activated.");
        }
        car.setAvailable(!Boolean.TRUE.equals(car.getAvailable()));
        return CarDto.fromEntity(carRepository.save(car));
    }

    @Transactional
    public void deleteCarForOwner(Long ownerId, Long carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));
        if (!Objects.equals(car.getGarage().getOwnerId(), ownerId)) {
            throw new AccessDeniedException("You do not own this vehicle");
        }
        if (Boolean.TRUE.equals(car.getRemovedByAdmin())) {
            throw new BadRequestException("Vehicles removed by administration cannot be deleted by the owner.");
        }
        if (Boolean.TRUE.equals(car.getGarage().getOwnerBlocked()) || car.getGarage().getStatus() == Garage.GarageStatus.SUSPENDED) {
            throw new BadRequestException("Vehicles in a blocked or suspended garage cannot be deleted.");
        }
        deleteOrDeactivateCar(car, false, null);
    }

    // --- Admin Oversight & Moderation (No creation or pricing edits) ---

    public PageResponse<CarDto> getAdminCars(String city, Long garageId, Garage.GarageStatus garageStatus,
                                             Boolean removedByAdmin, Boolean available, String search, int page, int size) {
        Page<Car> result = carRepository.findAll(
                CarSpecification.adminCarFilter(city, garageId, garageStatus, removedByAdmin, available, search),
                PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), Sort.by(Sort.Direction.DESC, "id"))
        );
        List<CarDto> content = result.getContent().stream().map(CarDto::fromEntity).collect(Collectors.toList());
        return new PageResponse<>(content, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional
    public CarDto moderateCarAdmin(Long id, boolean remove, String reason) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
        if (remove) {
            if (reason == null || reason.isBlank()) {
                throw new BadRequestException("A moderation reason is required when removing a listing");
            }
            car.setRemovedByAdmin(true);
            car.setModerationReason(reason.trim());
            car.setAvailable(false);
            Car saved = carRepository.save(car);
            cancelBookingsForCarSafely(saved.getId(), "Vehicle removed by administration: " + reason.trim());
            return CarDto.fromEntity(saved);
        } else {
            car.setRemovedByAdmin(false);
            car.setModerationReason(null);
            boolean garageActive = car.getGarage() != null
                    && car.getGarage().getStatus() == Garage.GarageStatus.APPROVED
                    && !Boolean.TRUE.equals(car.getGarage().getOwnerBlocked());
            car.setAvailable(garageActive);
            return CarDto.fromEntity(carRepository.save(car));
        }
    }

    @Transactional
    public void deleteCarForAdmin(Long id, String reason) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
        String effectiveReason = (reason != null && !reason.isBlank())
                ? reason.trim()
                : "Removed by platform administration";
        deleteOrDeactivateCar(car, true, effectiveReason);
        cancelBookingsForCarSafely(id, effectiveReason);
    }

    // --- Favorites ---

    public List<CarDto> getFavorites(Long userId) {
        List<Car> cars = favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(Favorite::getCar)
                .filter(Objects::nonNull)
                .filter(this::isPubliclyVisible)
                .collect(Collectors.toList());
        return enrichCarList(cars);
    }

    @Transactional
    public void addFavorite(Long userId, Long carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + carId));
        if (!isPubliclyVisible(car)) {
            throw new BadRequestException("Unavailable vehicles cannot be added to favorites");
        }
        if (favoriteRepository.existsByUserIdAndCarId(userId, carId)) {
            return;
        }
        try {
            favoriteRepository.saveAndFlush(new Favorite(userId, car));
        } catch (DataIntegrityViolationException ignored) {
        }
    }

    @Transactional
    public void removeFavorite(Long userId, Long carId) {
        favoriteRepository.deleteByUserIdAndCarId(userId, carId);
    }

    public long getFavoriteCount(Long userId) {
        return favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(Favorite::getCar)
                .filter(Objects::nonNull)
                .filter(this::isPubliclyVisible)
                .count();
    }

    public Map<String, Object> getFleetStats() {
        Map<String, Long> fuelDist = new LinkedHashMap<>();
        for (Object[] row : carRepository.countCarsGroupedByFuelType()) {
            String key = row[0] != null ? row[0].toString() : "OTHER";
            fuelDist.put(key, ((Number) row[1]).longValue());
        }
        Map<String, Long> transDist = new LinkedHashMap<>();
        for (Object[] row : carRepository.countCarsGroupedByTransmission()) {
            String key = row[0] != null ? row[0].toString() : "AUTOMATIC";
            transDist.put(key, ((Number) row[1]).longValue());
        }

        Map<String, Long> garageStatusDist = new LinkedHashMap<>();
        for (Garage.GarageStatus s : Garage.GarageStatus.values()) {
            garageStatusDist.put(s.name(), 0L);
        }
        for (Object[] row : garageRepository.countGaragesGroupedByStatus()) {
            if (row[0] != null) {
                garageStatusDist.put(row[0].toString(), ((Number) row[1]).longValue());
            }
        }
        Map<String, Long> cityDist = new LinkedHashMap<>();
        for (Object[] row : garageRepository.countGaragesGroupedByCity()) {
            if (row[0] != null) {
                cityDist.put(row[0].toString(), ((Number) row[1]).longValue());
            }
        }

        long totalCars = carRepository.count();
        long availableCars = carRepository.countPubliclyAvailableCars();
        long totalGarages = garageRepository.count();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalCars", totalCars);
        stats.put("availableCars", availableCars);
        stats.put("totalGarages", totalGarages);
        stats.put("pendingGarages", garageStatusDist.getOrDefault(Garage.GarageStatus.PENDING.name(), 0L));
        stats.put("fuelTypeDistribution", fuelDist);
        stats.put("transmissionDistribution", transDist);
        stats.put("garageStatusDistribution", garageStatusDist);
        stats.put("cityGarageDistribution", cityDist);
        return stats;
    }

    private boolean isPubliclyVisible(Car c) {
        return c != null
                && Boolean.TRUE.equals(c.getAvailable())
                && !Boolean.TRUE.equals(c.getRemovedByAdmin())
                && c.getGarage() != null
                && c.getGarage().getStatus() == Garage.GarageStatus.APPROVED
                && !Boolean.TRUE.equals(c.getGarage().getOwnerBlocked());
    }

    private void deleteOrDeactivateCar(Car car, boolean byAdmin, String reason) {
        long bookingCount = 1L;
        try {
            Long count = bookingClient.countBookingsByCar(car.getId());
            bookingCount = count != null ? count : 0L;
        } catch (Exception ex) {
            log.warn("Could not check booking history for car {} ({}); marking unavailable instead of hard deleting", car.getId(), ex.getMessage());
        }
        if (bookingCount > 0) {
            car.setAvailable(false);
            if (byAdmin) {
                car.setRemovedByAdmin(true);
                car.setModerationReason(reason);
            }
            carRepository.save(car);
        } else {
            favoriteRepository.deleteByCarId(car.getId());
            carRepository.delete(car);
        }
    }

    private void cancelBookingsForCarSafely(Long carId, String reason) {
        try {
            bookingClient.cancelBookingsByCar(carId, reason);
        } catch (Exception ex) {
            log.warn("Could not cancel bookings in booking-service for car {}: {}", carId, ex.getMessage());
        }
    }

    private Brand resolveBrand(CarDto dto) {
        if (dto.getBrandId() != null) {
            return brandRepository.findById(dto.getBrandId())
                    .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + dto.getBrandId()));
        }
        if (dto.getBrandName() != null && !dto.getBrandName().isBlank()) {
            return brandRepository.findByNameIgnoreCase(dto.getBrandName().trim())
                    .orElseThrow(() -> new ResourceNotFoundException("Brand not found: " + dto.getBrandName()));
        }
        throw new BadRequestException("Brand ID or Brand Name is required");
    }

    private Car applyCarDto(Car car, CarDto dto, Brand brand, Garage garage) {
        car.setName(dto.getName().trim());
        car.setBrand(brand);
        car.setGarage(garage);
        car.setRegistrationNumber(dto.getRegistrationNumber());
        car.setCarType(dto.getCarType() != null ? dto.getCarType() : Car.CarType.SEDAN);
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
        return car;
    }

    private Map<Long, List<BookedRangeDto>> fetchBookedRangesSafely(List<Long> carIds, LocalDate fromDate) {
        if (carIds.isEmpty()) return Collections.emptyMap();
        try {
            Map<Long, List<BookedRangeDto>> map = bookingClient.getActiveRanges(carIds, fromDate);
            return map != null ? map : Collections.emptyMap();
        } catch (Exception ex) {
            log.warn("booking-service unreachable while fetching active booked ranges: {}", ex.getMessage());
            return Collections.emptyMap();
        }
    }

    private List<CarDto> enrichCarList(List<Car> cars) {
        if (cars.isEmpty()) return Collections.emptyList();
        Map<Long, List<BookedRangeDto>> bookedMap = fetchBookedRangesSafely(
                cars.stream().map(Car::getId).collect(Collectors.toList()),
                LocalDate.now()
        );
        return cars.stream()
                .map(c -> enrichCarDto(c, bookedMap.getOrDefault(c.getId(), List.of()), null, null))
                .collect(Collectors.toList());
    }

    private CarDto enrichCarDto(Car car, List<BookedRangeDto> ranges, LocalDate fromDate, LocalDate toDate) {
        CarDto dto = CarDto.fromEntity(car);
        dto.setBookedDateRanges(ranges);
        LocalDate targetStart = fromDate != null ? fromDate : LocalDate.now();
        LocalDate targetEnd = toDate != null ? toDate : targetStart;
        boolean bookedNow = ranges.stream().anyMatch(r -> !(r.getToDate().isBefore(targetStart) || r.getFromDate().isAfter(targetEnd)));
        dto.setIsCurrentlyBooked(bookedNow);
        return dto;
    }
}
