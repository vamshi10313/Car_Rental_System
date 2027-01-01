package com.carrental.fleet.repository;

import com.carrental.fleet.entity.Car;
import com.carrental.fleet.entity.Garage;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Builds dynamic SQL WHERE clauses for Car search/filtering using Spring Data JPA Specifications.
 */
public final class CarSpecification {

    private CarSpecification() {}

    public static Specification<Car> publicCatalogFilter(
            String city, Long garageId, String brand, String carType,
            String fuelType, String transmission, BigDecimal minPrice,
            BigDecimal maxPrice, Integer seats, String search) {

        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Car, Garage> garageJoin = root.join("garage");

            // Strict public visibility: APPROVED garage, unblocked owner, active & non-moderated car
            predicates.add(cb.equal(garageJoin.get("status"), Garage.GarageStatus.APPROVED));
            predicates.add(cb.isFalse(garageJoin.get("ownerBlocked")));
            predicates.add(cb.isTrue(root.get("available")));
            predicates.add(cb.isFalse(root.get("removedByAdmin")));

            if (garageId != null) {
                predicates.add(cb.equal(garageJoin.get("id"), garageId));
            }
            if (hasText(city) && !city.equalsIgnoreCase("All Cities")) {
                predicates.add(cb.equal(cb.lower(garageJoin.get("city")), city.trim().toLowerCase()));
            }
            if (hasText(brand) && !brand.equalsIgnoreCase("All Brands")) {
                String b = brand.trim();
                Predicate byName = cb.equal(cb.lower(root.join("brand").get("name")), b.toLowerCase());
                try {
                    Predicate byId = cb.equal(root.join("brand").get("id"), Long.valueOf(b));
                    predicates.add(cb.or(byName, byId));
                } catch (NumberFormatException ignored) {
                    predicates.add(byName);
                }
            }
            if (hasText(carType) && !carType.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(root.get("carType"), Car.CarType.valueOf(carType.trim().toUpperCase())));
            }
            if (hasText(fuelType) && !fuelType.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(root.get("fuelType"), Car.FuelType.valueOf(fuelType.trim().toUpperCase())));
            }
            if (hasText(transmission) && !transmission.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(root.get("transmission"), Car.Transmission.valueOf(transmission.trim().toUpperCase())));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("pricePerDay"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("pricePerDay"), maxPrice));
            }
            if (seats != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("seatingCapacity"), seats));
            }
            if (hasText(search)) {
                String like = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.join("brand").get("name")), like),
                        cb.like(cb.lower(garageJoin.get("name")), like),
                        cb.like(cb.lower(cb.coalesce(root.get("description"), "")), like)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    public static Specification<Car> adminCarFilter(
            String city, Long garageId, Garage.GarageStatus garageStatus,
            Boolean removedByAdmin, Boolean available, String search) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Car, Garage> garageJoin = root.join("garage");

            if (garageId != null) {
                predicates.add(cb.equal(garageJoin.get("id"), garageId));
            }
            if (garageStatus != null) {
                predicates.add(cb.equal(garageJoin.get("status"), garageStatus));
            }
            if (hasText(city) && !city.equalsIgnoreCase("All Cities")) {
                predicates.add(cb.equal(cb.lower(garageJoin.get("city")), city.trim().toLowerCase()));
            }
            if (removedByAdmin != null) {
                predicates.add(cb.equal(root.get("removedByAdmin"), removedByAdmin));
            }
            if (available != null) {
                predicates.add(cb.equal(root.get("available"), available));
            }
            if (hasText(search)) {
                String like = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(cb.coalesce(root.get("registrationNumber"), "")), like),
                        cb.like(cb.lower(root.join("brand").get("name")), like),
                        cb.like(cb.lower(garageJoin.get("name")), like),
                        cb.like(cb.lower(garageJoin.get("city")), like)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }
}
