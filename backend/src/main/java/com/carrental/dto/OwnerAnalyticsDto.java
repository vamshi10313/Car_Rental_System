package com.carrental.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class OwnerAnalyticsDto {

    private long totalCars;
    private long activeCars;
    private long inactiveCars;

    private long totalBookings;
    private long pendingBookings;
    private long approvedBookings;
    private long completedBookings;
    private long cancelledBookings;
    private long rejectedBookings;

    private double utilizationRate; // Active vs Total fleet percentage
    private double approvalRate;    // Approved vs Total requested percentage
    private double completionRate;  // Completed vs Approved percentage

    private BigDecimal totalGrossRevenue;
    private BigDecimal totalNetEarnings;
    private BigDecimal averageBookingValue;

    private String mostRentedCar;
    private long mostRentedCarBookings;
    private String highestRevenueCar;
    private BigDecimal highestRevenueCarAmount;

    private List<MonthlyBookingStat> monthlyBookingStats = new ArrayList<>();

    public OwnerAnalyticsDto() {
    }

    public static class MonthlyBookingStat {
        private String month;
        private long totalBookings;
        private long completed;
        private BigDecimal revenue;

        public MonthlyBookingStat() {
        }

        public MonthlyBookingStat(String month, long totalBookings, long completed, BigDecimal revenue) {
            this.month = month;
            this.totalBookings = totalBookings;
            this.completed = completed;
            this.revenue = revenue;
        }

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }
        public long getTotalBookings() { return totalBookings; }
        public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }
        public long getCompleted() { return completed; }
        public void setCompleted(long completed) { this.completed = completed; }
        public BigDecimal getRevenue() { return revenue; }
        public void setRevenue(BigDecimal revenue) { this.revenue = revenue; }
    }

    // Getters and Setters
    public long getTotalCars() { return totalCars; }
    public void setTotalCars(long totalCars) { this.totalCars = totalCars; }
    public long getActiveCars() { return activeCars; }
    public void setActiveCars(long activeCars) { this.activeCars = activeCars; }
    public long getInactiveCars() { return inactiveCars; }
    public void setInactiveCars(long inactiveCars) { this.inactiveCars = inactiveCars; }
    public long getTotalBookings() { return totalBookings; }
    public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }
    public long getPendingBookings() { return pendingBookings; }
    public void setPendingBookings(long pendingBookings) { this.pendingBookings = pendingBookings; }
    public long getApprovedBookings() { return approvedBookings; }
    public void setApprovedBookings(long approvedBookings) { this.approvedBookings = approvedBookings; }
    public long getCompletedBookings() { return completedBookings; }
    public void setCompletedBookings(long completedBookings) { this.completedBookings = completedBookings; }
    public long getCancelledBookings() { return cancelledBookings; }
    public void setCancelledBookings(long cancelledBookings) { this.cancelledBookings = cancelledBookings; }
    public long getRejectedBookings() { return rejectedBookings; }
    public void setRejectedBookings(long rejectedBookings) { this.rejectedBookings = rejectedBookings; }
    public double getUtilizationRate() { return utilizationRate; }
    public void setUtilizationRate(double utilizationRate) { this.utilizationRate = utilizationRate; }
    public double getApprovalRate() { return approvalRate; }
    public void setApprovalRate(double approvalRate) { this.approvalRate = approvalRate; }
    public double getCompletionRate() { return completionRate; }
    public void setCompletionRate(double completionRate) { this.completionRate = completionRate; }
    public BigDecimal getTotalGrossRevenue() { return totalGrossRevenue; }
    public void setTotalGrossRevenue(BigDecimal totalGrossRevenue) { this.totalGrossRevenue = totalGrossRevenue; }
    public BigDecimal getTotalNetEarnings() { return totalNetEarnings; }
    public void setTotalNetEarnings(BigDecimal totalNetEarnings) { this.totalNetEarnings = totalNetEarnings; }
    public BigDecimal getAverageBookingValue() { return averageBookingValue; }
    public void setAverageBookingValue(BigDecimal averageBookingValue) { this.averageBookingValue = averageBookingValue; }
    public String getMostRentedCar() { return mostRentedCar; }
    public void setMostRentedCar(String mostRentedCar) { this.mostRentedCar = mostRentedCar; }
    public long getMostRentedCarBookings() { return mostRentedCarBookings; }
    public void setMostRentedCarBookings(long mostRentedCarBookings) { this.mostRentedCarBookings = mostRentedCarBookings; }
    public String getHighestRevenueCar() { return highestRevenueCar; }
    public void setHighestRevenueCar(String highestRevenueCar) { this.highestRevenueCar = highestRevenueCar; }
    public BigDecimal getHighestRevenueCarAmount() { return highestRevenueCarAmount; }
    public void setHighestRevenueCarAmount(BigDecimal highestRevenueCarAmount) { this.highestRevenueCarAmount = highestRevenueCarAmount; }
    public List<MonthlyBookingStat> getMonthlyBookingStats() { return monthlyBookingStats; }
    public void setMonthlyBookingStats(List<MonthlyBookingStat> monthlyBookingStats) { this.monthlyBookingStats = monthlyBookingStats; }
}
