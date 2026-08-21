package com.carrental.repository;

import com.carrental.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Booking> findAllByOrderByCreatedAtDesc();

    List<Booking> findByStatusOrderByCreatedAtDesc(Booking.BookingStatus status);

    List<Booking> findByGarageIdOrderByCreatedAtDesc(Long garageId);

    List<Booking> findByGarageOwnerIdOrderByCreatedAtDesc(Long ownerId);

    List<Booking> findByGarageOwnerIdAndStatusOrderByCreatedAtDesc(Long ownerId, Booking.BookingStatus status);

    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.car.id = :carId " +
           "AND b.status IN ('PENDING', 'APPROVED') " +
           "AND NOT (b.toDate < :fromDate OR b.fromDate > :toDate)")
    boolean hasOverlappingBookings(@Param("carId") Long carId,
                                   @Param("fromDate") LocalDate fromDate,
                                   @Param("toDate") LocalDate toDate);

    @Query("SELECT b FROM Booking b WHERE b.car.id = :carId " +
           "AND b.status IN ('PENDING', 'APPROVED') " +
           "AND b.toDate >= :fromDate ORDER BY b.fromDate ASC")
    List<Booking> findActiveBookingsForCar(@Param("carId") Long carId, @Param("fromDate") LocalDate fromDate);

    @Query("SELECT b FROM Booking b WHERE b.car.id IN :carIds " +
           "AND b.status IN ('PENDING', 'APPROVED') " +
           "AND b.toDate >= :fromDate ORDER BY b.fromDate ASC")
    List<Booking> findActiveBookingsForCarIds(@Param("carIds") List<Long> carIds, @Param("fromDate") LocalDate fromDate);

    long countByStatus(Booking.BookingStatus status);

    long countByGarageOwnerId(Long ownerId);

    long countByGarageOwnerIdAndStatus(Long ownerId, Booking.BookingStatus status);

    @Query("SELECT COALESCE(SUM(b.totalPrice), 0) FROM Booking b WHERE b.status IN ('APPROVED', 'COMPLETED')")
    BigDecimal calculateTotalRevenue();

    @Query("SELECT COALESCE(SUM(b.totalPrice), 0) FROM Booking b WHERE b.garage.owner.id = :ownerId AND b.status IN ('APPROVED', 'COMPLETED')")
    BigDecimal calculateOwnerRevenue(@Param("ownerId") Long ownerId);
}
