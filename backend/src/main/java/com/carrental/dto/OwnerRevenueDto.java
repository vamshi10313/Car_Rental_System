package com.carrental.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class OwnerRevenueDto {

    private BigDecimal totalRevenue;      // Gross GMV
    private BigDecimal platformFee;       // 15% platform processing fee
    private BigDecimal netEarnings;       // 85% net settlement
    private BigDecimal monthlyRevenue;    // Current calendar month gross
    private BigDecimal monthlyNet;        // Current calendar month net (85%)
    private BigDecimal weeklyRevenue;     // Current week gross
    private BigDecimal weeklyNet;         // Current week net (85%)
    private long completedRentals;
    private long activeRentals;
    private List<CarRevenueSummary> carRevenueList = new ArrayList<>();
    private List<MonthlyRevenueTrend> monthlyTrends = new ArrayList<>();

    public OwnerRevenueDto() {
    }

    public static class CarRevenueSummary {
        private Long carId;
        private String carName;
        private String brandName;
        private String registrationNumber;
        private String imageUrl;
        private long totalBookings;
        private long completedBookings;
        private BigDecimal grossRevenue;
        private BigDecimal netEarnings;

        public CarRevenueSummary() {
        }

        public CarRevenueSummary(Long carId, String carName, String brandName, String registrationNumber,
                                 String imageUrl, long totalBookings, long completedBookings,
                                 BigDecimal grossRevenue, BigDecimal netEarnings) {
            this.carId = carId;
            this.carName = carName;
            this.brandName = brandName;
            this.registrationNumber = registrationNumber;
            this.imageUrl = imageUrl;
            this.totalBookings = totalBookings;
            this.completedBookings = completedBookings;
            this.grossRevenue = grossRevenue;
            this.netEarnings = netEarnings;
        }

        public Long getCarId() { return carId; }
        public void setCarId(Long carId) { this.carId = carId; }
        public String getCarName() { return carName; }
        public void setCarName(String carName) { this.carName = carName; }
        public String getBrandName() { return brandName; }
        public void setBrandName(String brandName) { this.brandName = brandName; }
        public String getRegistrationNumber() { return registrationNumber; }
        public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public long getTotalBookings() { return totalBookings; }
        public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }
        public long getCompletedBookings() { return completedBookings; }
        public void setCompletedBookings(long completedBookings) { this.completedBookings = completedBookings; }
        public BigDecimal getGrossRevenue() { return grossRevenue; }
        public void setGrossRevenue(BigDecimal grossRevenue) { this.grossRevenue = grossRevenue; }
        public BigDecimal getNetEarnings() { return netEarnings; }
        public void setNetEarnings(BigDecimal netEarnings) { this.netEarnings = netEarnings; }
    }

    public static class MonthlyRevenueTrend {
        private String monthName;
        private BigDecimal gross;
        private BigDecimal net;
        private long bookingCount;

        public MonthlyRevenueTrend() {
        }

        public MonthlyRevenueTrend(String monthName, BigDecimal gross, BigDecimal net, long bookingCount) {
            this.monthName = monthName;
            this.gross = gross;
            this.net = net;
            this.bookingCount = bookingCount;
        }

        public String getMonthName() { return monthName; }
        public void setMonthName(String monthName) { this.monthName = monthName; }
        public BigDecimal getGross() { return gross; }
        public void setGross(BigDecimal gross) { this.gross = gross; }
        public BigDecimal getNet() { return net; }
        public void setNet(BigDecimal net) { this.net = net; }
        public long getBookingCount() { return bookingCount; }
        public void setBookingCount(long bookingCount) { this.bookingCount = bookingCount; }
    }

    // Getters and Setters
    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
    public BigDecimal getPlatformFee() { return platformFee; }
    public void setPlatformFee(BigDecimal platformFee) { this.platformFee = platformFee; }
    public BigDecimal getNetEarnings() { return netEarnings; }
    public void setNetEarnings(BigDecimal netEarnings) { this.netEarnings = netEarnings; }
    public BigDecimal getMonthlyRevenue() { return monthlyRevenue; }
    public void setMonthlyRevenue(BigDecimal monthlyRevenue) { this.monthlyRevenue = monthlyRevenue; }
    public BigDecimal getMonthlyNet() { return monthlyNet; }
    public void setMonthlyNet(BigDecimal monthlyNet) { this.monthlyNet = monthlyNet; }
    public BigDecimal getWeeklyRevenue() { return weeklyRevenue; }
    public void setWeeklyRevenue(BigDecimal weeklyRevenue) { this.weeklyRevenue = weeklyRevenue; }
    public BigDecimal getWeeklyNet() { return weeklyNet; }
    public void setWeeklyNet(BigDecimal weeklyNet) { this.weeklyNet = weeklyNet; }
    public long getCompletedRentals() { return completedRentals; }
    public void setCompletedRentals(long completedRentals) { this.completedRentals = completedRentals; }
    public long getActiveRentals() { return activeRentals; }
    public void setActiveRentals(long activeRentals) { this.activeRentals = activeRentals; }
    public List<CarRevenueSummary> getCarRevenueList() { return carRevenueList; }
    public void setCarRevenueList(List<CarRevenueSummary> carRevenueList) { this.carRevenueList = carRevenueList; }
    public List<MonthlyRevenueTrend> getMonthlyTrends() { return monthlyTrends; }
    public void setMonthlyTrends(List<MonthlyRevenueTrend> monthlyTrends) { this.monthlyTrends = monthlyTrends; }
}
