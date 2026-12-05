package com.carrental.service;

import com.carrental.dto.BookedRangeDto;
import com.carrental.dto.CarDto;
import com.carrental.entity.Booking;
import com.carrental.entity.Brand;
import com.carrental.entity.Car;
import com.carrental.exception.ResourceNotFoundException;
import com.carrental.repository.BookingRepository;
import com.carrental.repository.BrandRepository;
import com.carrental.repository.CarRepository;
import com.carrental.repository.GarageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CarService {

    private final CarRepository carRepository;
    private final BrandRepository brandRepository;
    private final GarageRepository garageRepository;
    private final BookingRepository bookingRepository;

    public CarService(CarRepository carRepository,
            BrandRepository brandRepository,
            GarageRepository garageRepository,
            BookingRepository bookingRepository) {
        this.carRepository = carRepository;
        this.brandRepository = brandRepository;
        this.garageRepository = garageRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<CarDto> getAllCars(String city, Long garageId, Long brandId,
            Car.Transmission transmission, Car.FuelType fuelType,
            Car.CarType carType, BigDecimal minPrice,
            BigDecimal maxPrice, String search, Boolean availableOnly,
            LocalDate startDate, LocalDate endDate) {
        List<Car> cars = carRepository.filterCarsWithLocationAndDates(
                city, garageId, brandId, transmission, fuelType, carType,
                minPrice, maxPrice, search, availableOnly, startDate, endDate);
        return cars.stream().map(c -> mapToDto(c, startDate, endDate)).collect(Collectors.toList());
    }

    public List<CarDto> getCarsByGarageId(Long garageId) {
        com.carrental.entity.Garage garage = garageRepository.findById(garageId)
                .orElseThrow(() -> new ResourceNotFoundException("Garage not found with id: " + garageId));
        if (garage.getStatus() != com.carrental.entity.Garage.GarageStatus.APPROVED) {
            throw new ResourceNotFoundException("Garage is not currently active.");
        }
        return carRepository.findByGarageId(garageId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<CarDto> getFeaturedCars() {
        return carRepository.findByAvailableTrue().stream()
                .filter(c -> c.getGarage() != null && c.getGarage().getStatus() == com.carrental.entity.Garage.GarageStatus.APPROVED)
                .map(this::mapToDto)
                .filter(dto -> Boolean.TRUE.equals(dto.getAvailable()))
                .limit(6)
                .collect(Collectors.toList());
    }

    public CarDto getCarById(Long id) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
        return mapToDto(car);
    }

    public Car getCarEntityById(Long id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
    }

    private Brand resolveBrand(CarDto dto) {
        if (dto.getBrandId() != null) {
            return brandRepository.findById(dto.getBrandId())
                    .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + dto.getBrandId()));
        }
        if (dto.getBrandName() != null && !dto.getBrandName().trim().isEmpty()) {
            String trimmed = dto.getBrandName().trim();
            return brandRepository.findByNameIgnoreCase(trimmed)
                    .orElseGet(() -> {
                        Brand newBrand = new Brand();
                        newBrand.setName(trimmed);
                        newBrand.setCountry("International");
                        return brandRepository.save(newBrand);
                    });
        }
        throw new com.carrental.exception.BadRequestException("Brand ID or brand name is required");
    }

    @Transactional
    public CarDto createCar(CarDto dto) {
        Brand brand = resolveBrand(dto);

        Car car = new Car();
        mapDtoToEntity(dto, car, brand);
        if (dto.getGarageId() != null) {
            com.carrental.entity.Garage garage = garageRepository.findById(dto.getGarageId())
                    .orElse(null);
            car.setGarage(garage);
        }
        Car saved = carRepository.save(car);
        return mapToDto(saved);
    }

    @Transactional
    public CarDto updateCar(Long id, CarDto dto) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));

        Brand brand = resolveBrand(dto);

        mapDtoToEntity(dto, car, brand);
        if (dto.getGarageId() != null) {
            com.carrental.entity.Garage garage = garageRepository.findById(dto.getGarageId())
                    .orElse(null);
            car.setGarage(garage);
        }
        Car updated = carRepository.save(car);
        return mapToDto(updated);
    }

    @Transactional
    public void deleteCar(Long id) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
        carRepository.delete(car);
    }

    @Transactional
    public CarDto toggleAvailability(Long id) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
        car.setAvailable(!Boolean.TRUE.equals(car.getAvailable()));
        Car updated = carRepository.save(car);
        return mapToDto(updated);
    }

    public CarDto mapToDto(Car car) {
        return mapToDto(car, null, null);
    }

    public CarDto mapToDto(Car car, LocalDate startDate, LocalDate endDate) {
        CarDto dto = new CarDto();
        dto.setId(car.getId());
        dto.setName(car.getName());
        if (car.getBrand() != null) {
            dto.setBrandId(car.getBrand().getId());
            dto.setBrandName(car.getBrand().getName());
        }
        if (car.getGarage() != null) {
            dto.setGarageId(car.getGarage().getId());
            dto.setGarageName(car.getGarage().getName());
            dto.setGarageCity(car.getGarage().getCity());
            dto.setGarageAddress(car.getGarage().getAddress());
        }
        dto.setRegistrationNumber(car.getRegistrationNumber());
        dto.setCarType(car.getCarType());
        dto.setModelYear(car.getModelYear());
        dto.setColor(car.getColor());
        dto.setTransmission(car.getTransmission());
        dto.setFuelType(car.getFuelType());
        dto.setSeatingCapacity(car.getSeatingCapacity());
        dto.setPricePerDay(car.getPricePerDay());
        dto.setDescription(car.getDescription());
        dto.setImageUrl(car.getImageUrl());

        boolean staticAvailable = Boolean.TRUE.equals(car.getAvailable());
        dto.setIsUnderMaintenance(!staticAvailable);

        LocalDate today = LocalDate.now();
        boolean bookedToday = car.getId() != null
                && bookingRepository.hasOverlappingBookings(car.getId(), today, today);
        dto.setIsCurrentlyBooked(bookedToday);

        boolean hasOverlap;
        if (startDate != null && endDate != null && car.getId() != null) {
            hasOverlap = bookingRepository.hasOverlappingBookings(car.getId(), startDate, endDate);
        } else {
            hasOverlap = bookedToday;
        }

        dto.setAvailable(staticAvailable && !hasOverlap);

        if (car.getId() != null) {
            List<Booking> activeBookings = bookingRepository.findActiveBookingsForCar(car.getId(), today);
            List<BookedRangeDto> bookedRanges = activeBookings.stream()
                    .map(b -> new BookedRangeDto(b.getFromDate(), b.getToDate(), b.getStatus().name()))
                    .collect(Collectors.toList());
            dto.setBookedDateRanges(bookedRanges);
        }

        return dto;
    }

    private void mapDtoToEntity(CarDto dto, Car car, Brand brand) {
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
    }
}
