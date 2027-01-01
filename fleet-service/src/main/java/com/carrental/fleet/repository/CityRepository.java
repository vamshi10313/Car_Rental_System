package com.carrental.fleet.repository;

import com.carrental.fleet.entity.City;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CityRepository extends JpaRepository<City, Long> {
    Optional<City> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
    List<City> findByActiveTrueOrderByNameAsc();

    @Query("SELECT c FROM City c WHERE " +
           "(:active IS NULL OR c.active = :active) AND " +
           "(:search IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(c.state, '')) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY c.name ASC")
    Page<City> searchAdminCities(@Param("search") String search, @Param("active") Boolean active, Pageable pageable);
}
