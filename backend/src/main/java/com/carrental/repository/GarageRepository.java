package com.carrental.repository;

import com.carrental.entity.Garage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GarageRepository extends JpaRepository<Garage, Long> {

    List<Garage> findByOwnerId(Long ownerId);

    Optional<Garage> findFirstByOwnerId(Long ownerId);

    Optional<Garage> findByName(String name);

    List<Garage> findByStatus(Garage.GarageStatus status);

    List<Garage> findByCityIgnoreCaseAndStatus(String city, Garage.GarageStatus status);

    @Query("SELECT DISTINCT g.city FROM Garage g WHERE g.status = 'APPROVED'")
    List<String> findDistinctCitiesWithApprovedGarages();

    long countByStatus(Garage.GarageStatus status);

    @Query("SELECT g FROM Garage g WHERE g.status = 'APPROVED' AND (" +
            "LOWER(g.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(g.city) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(g.address) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Garage> searchApprovedGarages(@Param("query") String query);
}
