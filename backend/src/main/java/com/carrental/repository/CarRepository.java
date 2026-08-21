package com.carrental.repository;

import com.carrental.entity.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface CarRepository extends JpaRepository<Car, Long> {

    List<Car> findByAvailableTrue();

    Optional<Car> findByRegistrationNumber(String registrationNumber);

    List<Car> findByGarageId(Long garageId);

    List<Car> findByGarageOwnerId(Long ownerId);

    @Query("SELECT c FROM Car c WHERE " +
           "(c.garage IS NULL OR c.garage.status = 'APPROVED') AND " +
           "(:city IS NULL OR :city = '' OR (c.garage IS NOT NULL AND LOWER(c.garage.city) = LOWER(:city))) AND " +
           "(:garageId IS NULL OR (c.garage IS NOT NULL AND c.garage.id = :garageId)) AND " +
           "(:brandId IS NULL OR c.brand.id = :brandId) AND " +
           "(:transmission IS NULL OR c.transmission = :transmission) AND " +
           "(:fuelType IS NULL OR c.fuelType = :fuelType) AND " +
           "(:carType IS NULL OR c.carType = :carType) AND " +
           "(:minPrice IS NULL OR c.pricePerDay >= :minPrice) AND " +
           "(:maxPrice IS NULL OR c.pricePerDay <= :maxPrice) AND " +
           "(:search IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(c.brand.name) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:availableOnly IS NULL OR :availableOnly = false OR c.available = true) AND " +
           "(:startDate IS NULL OR :endDate IS NULL OR c.id NOT IN (" +
           "    SELECT b.car.id FROM Booking b " +
           "    WHERE b.status NOT IN ('CANCELLED', 'REJECTED') AND " +
           "          b.fromDate <= :endDate AND b.toDate >= :startDate" +
           "))")
    List<Car> filterCarsWithLocationAndDates(@Param("city") String city,
                                            @Param("garageId") Long garageId,
                                            @Param("brandId") Long brandId,
                                            @Param("transmission") Car.Transmission transmission,
                                            @Param("fuelType") Car.FuelType fuelType,
                                            @Param("carType") Car.CarType carType,
                                            @Param("minPrice") BigDecimal minPrice,
                                            @Param("maxPrice") BigDecimal maxPrice,
                                            @Param("search") String search,
                                            @Param("availableOnly") Boolean availableOnly,
                                            @Param("startDate") LocalDate startDate,
                                            @Param("endDate") LocalDate endDate);

    List<Car> findTop6ByAvailableTrueOrderByIdDesc();
}
