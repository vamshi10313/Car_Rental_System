package com.carrental.booking.repository;

import com.carrental.booking.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    boolean existsByBookingId(Long bookingId);
    List<Review> findByCarIdAndHiddenByAdminFalseOrderByCreatedAtDesc(Long carId);
    List<Review> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT r FROM Review r WHERE " +
           "(:hidden IS NULL OR r.hiddenByAdmin = :hidden) AND " +
           "(:search IS NULL OR LOWER(COALESCE(r.carName, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(r.garageName, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(r.userName, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(r.comment) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY r.createdAt DESC")
    Page<Review> searchAdminReviews(@Param("hidden") Boolean hidden,
                                    @Param("search") String search,
                                    Pageable pageable);
}
