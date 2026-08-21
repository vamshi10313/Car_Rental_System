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

        BigDecimal revenue = bookingRepository.calculateTotalRevenue();
        stats.setTotalRevenue(revenue != null ? revenue : BigDecimal.ZERO);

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
}
