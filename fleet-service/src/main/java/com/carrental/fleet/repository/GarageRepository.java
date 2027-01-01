package com.carrental.fleet.repository;

import com.carrental.fleet.entity.Garage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface GarageRepository extends JpaRepository<Garage, Long> {
    Optional<Garage> findByName(String name);
    Optional<Garage> findFirstByOwnerIdOrderByIdAsc(Long ownerId);
    List<Garage> findByOwnerIdOrderByIdAsc(Long ownerId);
    List<Garage> findByStatusOrderByCreatedAtDesc(Garage.GarageStatus status);
    List<Garage> findAllByOrderByCreatedAtDesc();
    long countByStatus(Garage.GarageStatus status);
    long countByCityIgnoreCase(String city);

    @Modifying
    @Query("UPDATE Garage g SET g.city = :newCity WHERE LOWER(g.city) = LOWER(:oldCity)")
    int renameCityOnGarages(@Param("oldCity") String oldCity, @Param("newCity") String newCity);

    @Query("SELECT g.status, COUNT(g) FROM Garage g GROUP BY g.status")
    List<Object[]> countGaragesGroupedByStatus();

    @Query("SELECT g.city, COUNT(g) FROM Garage g GROUP BY g.city")
    List<Object[]> countGaragesGroupedByCity();

    @Query("SELECT g FROM Garage g WHERE " +
           "(:status IS NULL OR g.status = :status) AND " +
           "(:city IS NULL OR LOWER(g.city) = LOWER(:city)) AND " +
           "(:search IS NULL OR LOWER(g.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(g.city) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(g.ownerName, '')) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(g.ownerEmail, '')) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY g.createdAt DESC")
    Page<Garage> searchAdminGarages(@Param("status") Garage.GarageStatus status,
                                    @Param("city") String city,
                                    @Param("search") String search,
                                    Pageable pageable);
}
