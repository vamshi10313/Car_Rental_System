package com.carrental.fleet.repository;

import com.carrental.fleet.entity.Brand;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    Optional<Brand> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);

    @Query("SELECT b FROM Brand b WHERE :search IS NULL OR LOWER(b.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(b.country, '')) LIKE LOWER(CONCAT('%', :search, '%')) ORDER BY b.name ASC")
    Page<Brand> searchAdminBrands(@Param("search") String search, Pageable pageable);
}
