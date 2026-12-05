package com.carrental.service;

import com.carrental.dto.BookingRequest;
import com.carrental.dto.BookingResponse;
import com.carrental.entity.Booking;
import com.carrental.entity.Car;
import com.carrental.entity.Garage;
import com.carrental.entity.User;
import com.carrental.exception.BadRequestException;
import com.carrental.exception.ResourceNotFoundException;
import com.carrental.repository.BookingRepository;
import com.carrental.repository.CarRepository;
import com.carrental.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final CarRepository carRepository;
    private final UserRepository userRepository;

    public BookingService(BookingRepository bookingRepository,
                          CarRepository carRepository,
                          UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.carRepository = carRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BookingResponse createBooking(String userEmail, BookingRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Car car = carRepository.findById(request.getCarId())
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + request.getCarId()));

        if (car.getGarage() == null || car.getGarage().getStatus() != Garage.GarageStatus.APPROVED) {
            String msg = (car.getGarage() != null && car.getGarage().getStatus() == Garage.GarageStatus.SUSPENDED)
                    ? "This rental garage is currently suspended and cannot accept bookings."
                    : "Cannot book vehicle from an unverified or pending garage.";
            throw new BadRequestException(msg);
        }

        if (!Boolean.TRUE.equals(car.getAvailable())) {
            throw new BadRequestException("Car is currently marked as unavailable for rent");
        }

        if (request.getToDate().isBefore(request.getFromDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }

        boolean hasOverlap = bookingRepository.hasOverlappingBookings(
                car.getId(), request.getFromDate(), request.getToDate()
        );
        if (hasOverlap) {
            throw new BadRequestException("Selected car is already reserved for the chosen date range");
        }

        long daysBetween = ChronoUnit.DAYS.between(request.getFromDate(), request.getToDate());
        int days = (int) Math.max(1, daysBetween);
        BigDecimal totalPrice = car.getPricePerDay().multiply(BigDecimal.valueOf(days));

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setCar(car);
        booking.setGarage(car.getGarage());
        booking.setFromDate(request.getFromDate());
        booking.setToDate(request.getToDate());
        booking.setDays(days);
        booking.setTotalPrice(totalPrice);
        booking.setStatus(Booking.BookingStatus.PENDING);
        booking.setPaymentStatus(Booking.PaymentStatus.PENDING);
        booking.setPickupLocation(request.getPickupLocation());
        booking.setReturnLocation(request.getReturnLocation());
        booking.setNotes(request.getNotes());

        Booking saved = bookingRepository.save(booking);
        return mapToResponse(saved);
    }

    public List<BookingResponse> getUserBookings(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse cancelBooking(String userEmail, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (!booking.getUser().getEmail().equals(userEmail)) {
            throw new BadRequestException("You are not authorized to cancel this booking");
        }

        if (booking.getStatus() == Booking.BookingStatus.CANCELLED || booking.getStatus() == Booking.BookingStatus.COMPLETED) {
            throw new BadRequestException("Cannot cancel booking with status: " + booking.getStatus());
        }

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        if (booking.getPaymentStatus() == Booking.PaymentStatus.PAID) {
            booking.setPaymentStatus(Booking.PaymentStatus.REFUNDED);
        }

        Booking updated = bookingRepository.save(booking);
        return mapToResponse(updated);
    }

    @Transactional
    public BookingResponse simulatePayment(String userEmail, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (!booking.getUser().getEmail().equals(userEmail)) {
            throw new BadRequestException("You are not authorized to process payment for this booking");
        }

        if (booking.getStatus() == Booking.BookingStatus.CANCELLED || booking.getStatus() == Booking.BookingStatus.REJECTED) {
            throw new BadRequestException("Cannot process payment for a cancelled or rejected booking");
        }

        booking.setPaymentStatus(Booking.PaymentStatus.PAID);
        Booking updated = bookingRepository.save(booking);
        return mapToResponse(updated);
    }

    public BookingResponse mapToResponse(Booking booking) {
        BookingResponse res = new BookingResponse();
        res.setId(booking.getId());
        if (booking.getUser() != null) {
            res.setUserId(booking.getUser().getId());
            res.setUserName(booking.getUser().getName());
            res.setUserEmail(booking.getUser().getEmail());
            res.setUserPhone(booking.getUser().getPhone());
        }
        if (booking.getCar() != null) {
            res.setCarId(booking.getCar().getId());
            res.setCarName(booking.getCar().getName());
            if (booking.getCar().getBrand() != null) {
                res.setBrandName(booking.getCar().getBrand().getName());
            }
            res.setRegistrationNumber(booking.getCar().getRegistrationNumber());
            res.setCarImageUrl(booking.getCar().getImageUrl());
            res.setPricePerDay(booking.getCar().getPricePerDay());
        }
        if (booking.getGarage() != null) {
            res.setGarageId(booking.getGarage().getId());
            res.setGarageName(booking.getGarage().getName());
            res.setGarageCity(booking.getGarage().getCity());
            res.setGarageAddress(booking.getGarage().getAddress());
        } else if (booking.getCar() != null && booking.getCar().getGarage() != null) {
            res.setGarageId(booking.getCar().getGarage().getId());
            res.setGarageName(booking.getCar().getGarage().getName());
            res.setGarageCity(booking.getCar().getGarage().getCity());
            res.setGarageAddress(booking.getCar().getGarage().getAddress());
        }
        res.setFromDate(booking.getFromDate());
        res.setToDate(booking.getToDate());
        res.setDays(booking.getDays());
        res.setTotalPrice(booking.getTotalPrice());
        res.setStatus(booking.getStatus());
        res.setPaymentStatus(booking.getPaymentStatus());
        res.setPickupLocation(booking.getPickupLocation());
        res.setReturnLocation(booking.getReturnLocation());
        res.setNotes(booking.getNotes());
        res.setCreatedAt(booking.getCreatedAt());
        return res;
    }
}
