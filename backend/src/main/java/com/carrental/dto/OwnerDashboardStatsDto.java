package com.carrental.dto;

import java.math.BigDecimal;

public class OwnerDashboardStatsDto {

    private Long garageId;
    private String garageName;
    private String garageStatus;
    private long totalCars;
    private long availableCars;
    private long totalBookings;
    private long pendingBookings;
    private long activeBookings;
    private BigDecimal totalRevenue;

    public OwnerDashboardStatsDto() {
    }

    public OwnerDashboardStatsDto(Long garageId, String garageName, String garageStatus,
                                  long totalCars, long availableCars, long totalBookings,
                                  long pendingBookings, long activeBookings, BigDecimal totalRevenue) {
        this.garageId = garageId;
        this.garageName = garageName;
        this.garageStatus = garageStatus;
        this.totalCars = totalCars;
        this.availableCars = availableCars;
        this.totalBookings = totalBookings;
        this.pendingBookings = pendingBookings;
        this.activeBookings = activeBookings;
        this.totalRevenue = totalRevenue;
    }

    // Getters and Setters
    public Long getGarageId() {
        return garageId;
    }

    public void setGarageId(Long garageId) {
        this.garageId = garageId;
    }

    public String getGarageName() {
        return garageName;
    }

    public void setGarageName(String garageName) {
        this.garageName = garageName;
    }

    public String getGarageStatus() {
        return garageStatus;
    }

    public void setGarageStatus(String garageStatus) {
        this.garageStatus = garageStatus;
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

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    private BigDecimal netEarnings;
    private BigDecimal platformFee;

    public BigDecimal getNetEarnings() {
        return netEarnings;
    }

    public void setNetEarnings(BigDecimal netEarnings) {
        this.netEarnings = netEarnings;
    }

    public BigDecimal getPlatformFee() {
        return platformFee;
    }

    public void setPlatformFee(BigDecimal platformFee) {
        this.platformFee = platformFee;
    }
}
