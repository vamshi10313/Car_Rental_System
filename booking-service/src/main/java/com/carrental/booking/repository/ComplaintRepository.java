package com.carrental.booking.repository;

import com.carrental.booking.entity.Complaint;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT c FROM Complaint c WHERE " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:search IS NULL OR LOWER(c.subject) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(c.userName, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(c.garageName, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR CAST(c.bookingId AS string) LIKE CONCAT('%', :search, '%')) " +
           "ORDER BY c.createdAt DESC")
    Page<Complaint> searchAdminComplaints(@Param("status") Complaint.ComplaintStatus status,
                                          @Param("search") String search,
                                          Pageable pageable);
}
