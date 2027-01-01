package com.carrental.fleet.repository;

import com.carrental.fleet.entity.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CarRepository extends JpaRepository<Car, Long>, JpaSpecificationExecutor<Car> {
    Optional<Car> findByRegistrationNumber(String registrationNumber);
    List<Car> findByGarageIdOrderByCreatedAtDesc(Long garageId);
    List<Car> findByGarageOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<Car> findTop6ByAvailableTrueOrderByIdDesc();
    long countByAvailableTrue();
    long countByGarageId(Long garageId);
    long countByBrandId(Long brandId);

    @Query("SELECT c.garage.id, COUNT(c) FROM Car c GROUP BY c.garage.id")
    List<Object[]> countCarsGroupedByGarage();

    @Query("SELECT COUNT(c) FROM Car c WHERE c.available = true AND c.removedByAdmin = false AND c.garage.status = 'APPROVED' AND c.garage.ownerBlocked = false")
    long countPubliclyAvailableCars();

    @Query("SELECT c.fuelType, COUNT(c) FROM Car c GROUP BY c.fuelType")
    List<Object[]> countCarsGroupedByFuelType();

    @Query("SELECT c.transmission, COUNT(c) FROM Car c GROUP BY c.transmission")
    List<Object[]> countCarsGroupedByTransmission();
}
