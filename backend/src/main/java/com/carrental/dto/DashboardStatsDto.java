package com.carrental.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardStatsDto {
    private long totalCars;
    private long availableCars;
    private long totalGarages;
    private long pendingGarages;
    private long totalOwners;
    private long totalBookings;
    private long pendingBookings;
    private long activeBookings;
    private long totalCustomers;
    private BigDecimal totalRevenue;
    private List<BookingResponse> recentBookings;

    public DashboardStatsDto() {}

    public long getTotalGarages() {
        return totalGarages;
    }

    public void setTotalGarages(long totalGarages) {
        this.totalGarages = totalGarages;
    }

    public long getPendingGarages() {
        return pendingGarages;
    }

    public void setPendingGarages(long pendingGarages) {
        this.pendingGarages = pendingGarages;
    }

    public long getTotalOwners() {
        return totalOwners;
    }

    public void setTotalOwners(long totalOwners) {
        this.totalOwners = totalOwners;
    }

    public long getTotalCars() {
        return totalCars;
    }

    public void setTotalCars(long totalCars) {
        this.totalCars = totalCars;
    }

    public long getAvailableCars() {
        return availableCars;
    }

    public void setAvailableCars(long availableCars) {
        this.availableCars = availableCars;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public long getPendingBookings() {
        return pendingBookings;
    }

    public void setPendingBookings(long pendingBookings) {
        this.pendingBookings = pendingBookings;
    }

    public long getActiveBookings() {
        return activeBookings;
    }

    public void setActiveBookings(long activeBookings) {
        this.activeBookings = activeBookings;
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public List<BookingResponse> getRecentBookings() {
        return recentBookings;
    }

    public void setRecentBookings(List<BookingResponse> recentBookings) {
        this.recentBookings = recentBookings;
    }
}
