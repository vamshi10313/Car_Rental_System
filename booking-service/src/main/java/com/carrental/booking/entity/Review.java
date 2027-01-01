package com.carrental.booking.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reviews", uniqueConstraints = {
        @UniqueConstraint(name = "uk_reviews_booking", columnNames = {"booking_id"})
}, indexes = {
        @Index(name = "idx_reviews_car_visible", columnList = "car_id, hidden_by_admin, created_at"),
        @Index(name = "idx_reviews_user_id", columnList = "user_id")
})
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_id", nullable = false)
    private Long bookingId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "user_name")
    private String userName;

    @Column(name = "car_id", nullable = false)
    private Long carId;

    @Column(name = "car_name")
    private String carName;

    @Column(name = "garage_id", nullable = false)
    private Long garageId;

    @Column(name = "garage_name")
    private String garageName;

    @Column(nullable = false)
    private Integer rating;

    @Column(length = 1000, nullable = false)
    private String comment;

    @Column(name = "hidden_by_admin", nullable = false)
    private Boolean hiddenByAdmin = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        if (this.hiddenByAdmin == null) this.hiddenByAdmin = false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public Long getCarId() { return carId; }
    public void setCarId(Long carId) { this.carId = carId; }
    public String getCarName() { return carName; }
    public void setCarName(String carName) { this.carName = carName; }
    public Long getGarageId() { return garageId; }
    public void setGarageId(Long garageId) { this.garageId = garageId; }
    public String getGarageName() { return garageName; }
    public void setGarageName(String garageName) { this.garageName = garageName; }
    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
    public Boolean getHiddenByAdmin() { return hiddenByAdmin; }
    public void setHiddenByAdmin(Boolean hiddenByAdmin) { this.hiddenByAdmin = hiddenByAdmin; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
