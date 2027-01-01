package com.carrental.booking.repository;

import com.carrental.booking.entity.Booking;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Booking> findTop5ByOrderByCreatedAtDesc();
    List<Booking> findAllByOrderByCreatedAtDesc();
    List<Booking> findByStatusOrderByCreatedAtDesc(Booking.BookingStatus status);
    List<Booking> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    @Query("SELECT b FROM Booking b WHERE b.ownerId = :ownerId AND b.status NOT IN ('REJECTED', 'CANCELLED') ORDER BY b.createdAt DESC")
    List<Booking> findCalendarBookingsByOwnerId(@Param("ownerId") Long ownerId);

    @Query("SELECT b FROM Booking b WHERE (b.createdAt >= :startDt AND b.createdAt < :endDt) OR (b.createdAt IS NULL AND b.fromDate >= :startDate AND b.fromDate <= :endDate)")
    List<Booking> findBookingsForYear(@Param("startDt") LocalDateTime startDt,
                                      @Param("endDt") LocalDateTime endDt,
                                      @Param("startDate") LocalDate startDate,
                                      @Param("endDate") LocalDate endDate);
    List<Booking> findByCarIdOrderByCreatedAtDesc(Long carId);
    List<Booking> findByGarageIdAndStatusIn(Long garageId, List<Booking.BookingStatus> statuses);
    List<Booking> findByCarIdAndStatusIn(Long carId, List<Booking.BookingStatus> statuses);

    @Query("SELECT b FROM Booking b WHERE " +
           "(:status IS NULL OR b.status = :status) AND " +
           "(:paymentStatus IS NULL OR b.paymentStatus = :paymentStatus) AND " +
           "(:search IS NULL OR LOWER(COALESCE(b.userName, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(b.userEmail, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(b.carName, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(b.garageName, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR CAST(b.id AS string) LIKE CONCAT('%', :search, '%')) " +
           "ORDER BY b.createdAt DESC")
    Page<Booking> searchAdminBookings(@Param("status") Booking.BookingStatus status,
                                      @Param("paymentStatus") Booking.PaymentStatus paymentStatus,
                                      @Param("search") String search,
                                      Pageable pageable);

    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.carId = :carId " +
           "AND b.status IN ('PENDING', 'APPROVED') " +
           "AND NOT (b.toDate < :fromDate OR b.fromDate > :toDate)")
    boolean hasOverlappingBookings(@Param("carId") Long carId,
                                   @Param("fromDate") LocalDate fromDate,
                                   @Param("toDate") LocalDate toDate);

    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.carId = :carId " +
           "AND b.id <> :bookingId " +
           "AND b.status = 'APPROVED' " +
           "AND NOT (b.toDate < :fromDate OR b.fromDate > :toDate)")
    boolean hasOverlappingApprovedBookingsExcludingId(@Param("carId") Long carId,
                                                     @Param("fromDate") LocalDate fromDate,
                                                     @Param("toDate") LocalDate toDate,
                                                     @Param("bookingId") Long bookingId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.id = :id")
    Optional<Booking> findByIdForUpdate(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.carId = :carId " +
           "AND b.status IN ('PENDING', 'APPROVED') " +
           "AND NOT (b.toDate < :fromDate OR b.fromDate > :toDate)")
    List<Booking> findOverlappingBookingsForUpdate(@Param("carId") Long carId,
                                                   @Param("fromDate") LocalDate fromDate,
                                                   @Param("toDate") LocalDate toDate);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.carId = :carId " +
           "AND b.id <> :bookingId " +
           "AND b.status = 'APPROVED' " +
           "AND NOT (b.toDate < :fromDate OR b.fromDate > :toDate)")
    List<Booking> findOverlappingApprovedBookingsExcludingIdForUpdate(@Param("carId") Long carId,
                                                                     @Param("fromDate") LocalDate fromDate,
                                                                     @Param("toDate") LocalDate toDate,
                                                                     @Param("bookingId") Long bookingId);

    @Query("SELECT b FROM Booking b WHERE b.carId IN :carIds " +
           "AND b.status IN ('PENDING', 'APPROVED') " +
           "AND b.toDate >= :fromDate ORDER BY b.fromDate ASC")
    List<Booking> findActiveBookingsForCarIds(@Param("carIds") List<Long> carIds, @Param("fromDate") LocalDate fromDate);

    long countByCarId(Long carId);
    long countByStatus(Booking.BookingStatus status);
    long countByOwnerId(Long ownerId);
    long countByOwnerIdAndStatus(Long ownerId, Booking.BookingStatus status);
    long countByUserIdAndStatus(Long userId, Booking.BookingStatus status);

    @Query("SELECT COALESCE(SUM(b.totalPrice), 0) FROM Booking b WHERE b.status IN ('APPROVED', 'COMPLETED') AND b.paymentStatus = 'PAID'")
    BigDecimal calculateTotalRevenue();

    @Query("SELECT COALESCE(SUM(b.totalPrice), 0) FROM Booking b WHERE b.ownerId = :ownerId AND b.status IN ('APPROVED', 'COMPLETED') AND b.paymentStatus = 'PAID'")
    BigDecimal calculateOwnerRevenue(@Param("ownerId") Long ownerId);

    @Query("SELECT COALESCE(SUM(b.totalPrice), 0) FROM Booking b WHERE b.ownerId = :ownerId AND b.status IN ('APPROVED', 'COMPLETED') AND b.paymentStatus = 'PAID' AND b.fromDate >= :startDate AND b.fromDate <= :endDate")
    BigDecimal calculateOwnerRevenueInPeriod(@Param("ownerId") Long ownerId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(b.totalPrice), 0) FROM Booking b WHERE b.userId = :userId AND b.status IN ('APPROVED', 'COMPLETED') AND b.paymentStatus = 'PAID'")
    BigDecimal calculateCustomerTotalSpent(@Param("userId") Long userId);

    @Query("SELECT b FROM Booking b WHERE b.userId = :userId AND b.status = 'APPROVED' AND b.toDate >= :today ORDER BY b.fromDate ASC")
    List<Booking> findUpcomingByUserId(@Param("userId") Long userId, @Param("today") LocalDate today);

    @Query("SELECT b FROM Booking b WHERE b.userId = :userId AND (b.status IN ('COMPLETED', 'CANCELLED', 'REJECTED') OR (b.status = 'APPROVED' AND b.toDate < :today)) ORDER BY b.createdAt DESC")
    List<Booking> findHistoryByUserId(@Param("userId") Long userId, @Param("today") LocalDate today);
}
