package com.carrental.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class CustomerDashboardDto {

    private long upcomingRentalsCount;
    private long pendingBookingsCount;
    private long completedRentalsCount;
    private BigDecimal totalSpent = BigDecimal.ZERO;
    private long favoritesCount;

    private List<BookingResponse> recentBookings = new ArrayList<>();
    private List<CarDto> recommendedCars = new ArrayList<>();
    private List<CarDto> favoriteCars = new ArrayList<>();

    public CustomerDashboardDto() {
    }

    public long getUpcomingRentalsCount() {
        return upcomingRentalsCount;
    }

    public void setUpcomingRentalsCount(long upcomingRentalsCount) {
        this.upcomingRentalsCount = upcomingRentalsCount;
    }

    public long getPendingBookingsCount() {
        return pendingBookingsCount;
    }

    public void setPendingBookingsCount(long pendingBookingsCount) {
        this.pendingBookingsCount = pendingBookingsCount;
    }

    public long getCompletedRentalsCount() {
        return completedRentalsCount;
    }

    public void setCompletedRentalsCount(long completedRentalsCount) {
        this.completedRentalsCount = completedRentalsCount;
    }

    public BigDecimal getTotalSpent() {
        return totalSpent;
    }

    public void setTotalSpent(BigDecimal totalSpent) {
        this.totalSpent = totalSpent;
    }

    public long getFavoritesCount() {
        return favoritesCount;
    }

    public void setFavoritesCount(long favoritesCount) {
        this.favoritesCount = favoritesCount;
    }

    public List<BookingResponse> getRecentBookings() {
        return recentBookings;
    }

    public void setRecentBookings(List<BookingResponse> recentBookings) {
        this.recentBookings = recentBookings;
    }

    public List<CarDto> getRecommendedCars() {
        return recommendedCars;
    }

    public void setRecommendedCars(List<CarDto> recommendedCars) {
        this.recommendedCars = recommendedCars;
    }

    public List<CarDto> getFavoriteCars() {
        return favoriteCars;
    }

    public void setFavoriteCars(List<CarDto> favoriteCars) {
        this.favoriteCars = favoriteCars;
    }
}
