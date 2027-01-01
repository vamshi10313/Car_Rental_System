package com.carrental.auth.repository;

import com.carrental.auth.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    long countByRole(User.Role role);

    @Query("SELECT u FROM User u WHERE " +
           "(:role IS NULL OR u.role = :role) AND " +
           "(:blocked IS NULL OR u.blocked = :blocked) AND " +
           "(:search IS NULL OR LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(u.phone, '')) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY u.id DESC")
    Page<User> searchAdminUsers(@Param("search") String search,
                                @Param("role") User.Role role,
                                @Param("blocked") Boolean blocked,
                                Pageable pageable);
}
