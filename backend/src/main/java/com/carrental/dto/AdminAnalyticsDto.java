package com.carrental.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class AdminAnalyticsDto {
    private BigDecimal totalGrossRevenue;
    private BigDecimal platformCommissionEarnings;
    private BigDecimal partnerPayoutsTotal;
    private Double commissionRate = 15.0; // 15% platform commission

    private long totalBookingsCount;
    private long totalVehiclesCount;
    private long totalGaragesCount;
    private long totalUsersCount;

    private Map<String, Long> bookingStatusDistribution;
    private Map<String, Long> garageStatusDistribution;
    private Map<String, Long> fuelTypeDistribution;
    private Map<String, Long> transmissionDistribution;
    private Map<String, Long> cityGarageDistribution;

    private List<MonthlyMetric> monthlyTrends;

    public static class MonthlyMetric {
        private String month;
        private long bookings;
        private BigDecimal revenue;
        private BigDecimal platformCommission;
        private BigDecimal partnerPayouts;

        public MonthlyMetric() {}

        public MonthlyMetric(String month, long bookings, BigDecimal revenue, BigDecimal platformCommission, BigDecimal partnerPayouts) {
            this.month = month;
            this.bookings = bookings;
            this.revenue = revenue;
            this.platformCommission = platformCommission;
            this.partnerPayouts = partnerPayouts;
        }

        public String getMonth() {
            return month;
        }

        public void setMonth(String month) {
            this.month = month;
        }

        public long getBookings() {
            return bookings;
        }

        public void setBookings(long bookings) {
            this.bookings = bookings;
        }

        public BigDecimal getRevenue() {
            return revenue;
        }

        public void setRevenue(BigDecimal revenue) {
            this.revenue = revenue;
        }

        public BigDecimal getPlatformCommission() {
            return platformCommission;
        }

        public void setPlatformCommission(BigDecimal platformCommission) {
            this.platformCommission = platformCommission;
        }

        public BigDecimal getPartnerPayouts() {
            return partnerPayouts;
        }

        public void setPartnerPayouts(BigDecimal partnerPayouts) {
            this.partnerPayouts = partnerPayouts;
        }
    }

    public AdminAnalyticsDto() {}

    public BigDecimal getTotalGrossRevenue() {
        return totalGrossRevenue;
    }

    public void setTotalGrossRevenue(BigDecimal totalGrossRevenue) {
        this.totalGrossRevenue = totalGrossRevenue;
    }

    public BigDecimal getPlatformCommissionEarnings() {
        return platformCommissionEarnings;
    }

    public void setPlatformCommissionEarnings(BigDecimal platformCommissionEarnings) {
        this.platformCommissionEarnings = platformCommissionEarnings;
    }

    public BigDecimal getPartnerPayoutsTotal() {
        return partnerPayoutsTotal;
    }

    public void setPartnerPayoutsTotal(BigDecimal partnerPayoutsTotal) {
        this.partnerPayoutsTotal = partnerPayoutsTotal;
    }

    public Double getCommissionRate() {
        return commissionRate;
    }

    public void setCommissionRate(Double commissionRate) {
        this.commissionRate = commissionRate;
    }

    public long getTotalBookingsCount() {
        return totalBookingsCount;
    }

    public void setTotalBookingsCount(long totalBookingsCount) {
        this.totalBookingsCount = totalBookingsCount;
    }

    public long getTotalVehiclesCount() {
        return totalVehiclesCount;
    }

    public void setTotalVehiclesCount(long totalVehiclesCount) {
        this.totalVehiclesCount = totalVehiclesCount;
    }

    public long getTotalGaragesCount() {
        return totalGaragesCount;
    }

    public void setTotalGaragesCount(long totalGaragesCount) {
        this.totalGaragesCount = totalGaragesCount;
    }

    public long getTotalUsersCount() {
        return totalUsersCount;
    }

    public void setTotalUsersCount(long totalUsersCount) {
        this.totalUsersCount = totalUsersCount;
    }

    public Map<String, Long> getBookingStatusDistribution() {
        return bookingStatusDistribution;
    }

    public void setBookingStatusDistribution(Map<String, Long> bookingStatusDistribution) {
        this.bookingStatusDistribution = bookingStatusDistribution;
    }

    public Map<String, Long> getGarageStatusDistribution() {
        return garageStatusDistribution;
    }

    public void setGarageStatusDistribution(Map<String, Long> garageStatusDistribution) {
        this.garageStatusDistribution = garageStatusDistribution;
    }

    public Map<String, Long> getFuelTypeDistribution() {
        return fuelTypeDistribution;
    }

    public void setFuelTypeDistribution(Map<String, Long> fuelTypeDistribution) {
        this.fuelTypeDistribution = fuelTypeDistribution;
    }

    public Map<String, Long> getTransmissionDistribution() {
        return transmissionDistribution;
    }

    public void setTransmissionDistribution(Map<String, Long> transmissionDistribution) {
        this.transmissionDistribution = transmissionDistribution;
    }

    public Map<String, Long> getCityGarageDistribution() {
        return cityGarageDistribution;
    }

    public void setCityGarageDistribution(Map<String, Long> cityGarageDistribution) {
        this.cityGarageDistribution = cityGarageDistribution;
    }

    public List<MonthlyMetric> getMonthlyTrends() {
        return monthlyTrends;
    }

    public void setMonthlyTrends(List<MonthlyMetric> monthlyTrends) {
        this.monthlyTrends = monthlyTrends;
    }
}
