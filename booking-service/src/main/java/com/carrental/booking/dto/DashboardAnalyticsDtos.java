package com.carrental.booking.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class DashboardAnalyticsDtos {

    public static class CustomerDashboardDto {
        private long upcomingRentalsCount;
        private long pendingBookingsCount;
        private long completedRentalsCount;
        private BigDecimal totalSpent = BigDecimal.ZERO;
        private long favoritesCount;
        private List<BookingResponse> recentBookings = new ArrayList<>();
        private List<ExternalModels.CarDto> recommendedCars = new ArrayList<>();
        private List<ExternalModels.CarDto> favoriteCars = new ArrayList<>();

        public long getUpcomingRentalsCount() { return upcomingRentalsCount; }
        public void setUpcomingRentalsCount(long upcomingRentalsCount) { this.upcomingRentalsCount = upcomingRentalsCount; }
        public long getPendingBookingsCount() { return pendingBookingsCount; }
        public void setPendingBookingsCount(long pendingBookingsCount) { this.pendingBookingsCount = pendingBookingsCount; }
        public long getCompletedRentalsCount() { return completedRentalsCount; }
        public void setCompletedRentalsCount(long completedRentalsCount) { this.completedRentalsCount = completedRentalsCount; }
        public BigDecimal getTotalSpent() { return totalSpent; }
        public void setTotalSpent(BigDecimal totalSpent) { this.totalSpent = totalSpent; }
        public long getFavoritesCount() { return favoritesCount; }
        public void setFavoritesCount(long favoritesCount) { this.favoritesCount = favoritesCount; }
        public List<BookingResponse> getRecentBookings() { return recentBookings; }
        public void setRecentBookings(List<BookingResponse> recentBookings) { this.recentBookings = recentBookings; }
        public List<ExternalModels.CarDto> getRecommendedCars() { return recommendedCars; }
        public void setRecommendedCars(List<ExternalModels.CarDto> recommendedCars) { this.recommendedCars = recommendedCars; }
        public List<ExternalModels.CarDto> getFavoriteCars() { return favoriteCars; }
        public void setFavoriteCars(List<ExternalModels.CarDto> favoriteCars) { this.favoriteCars = favoriteCars; }
    }

    public static class OwnerDashboardStatsDto {
        private Long garageId;
        private String garageName;
        private String garageStatus;
        private long totalCars;
        private long availableCars;
        private long totalBookings;
        private long pendingBookings;
        private long activeBookings;
        private BigDecimal totalRevenue;
        private BigDecimal netEarnings;
        private BigDecimal platformFee;

        public Long getGarageId() { return garageId; }
        public void setGarageId(Long garageId) { this.garageId = garageId; }
        public String getGarageName() { return garageName; }
        public void setGarageName(String garageName) { this.garageName = garageName; }
        public String getGarageStatus() { return garageStatus; }
        public void setGarageStatus(String garageStatus) { this.garageStatus = garageStatus; }
        public long getTotalCars() { return totalCars; }
        public void setTotalCars(long totalCars) { this.totalCars = totalCars; }
        public long getAvailableCars() { return availableCars; }
        public void setAvailableCars(long availableCars) { this.availableCars = availableCars; }
        public long getTotalBookings() { return totalBookings; }
        public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }
        public long getPendingBookings() { return pendingBookings; }
        public void setPendingBookings(long pendingBookings) { this.pendingBookings = pendingBookings; }
        public long getActiveBookings() { return activeBookings; }
        public void setActiveBookings(long activeBookings) { this.activeBookings = activeBookings; }
        public BigDecimal getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
        public BigDecimal getNetEarnings() { return netEarnings; }
        public void setNetEarnings(BigDecimal netEarnings) { this.netEarnings = netEarnings; }
        public BigDecimal getPlatformFee() { return platformFee; }
        public void setPlatformFee(BigDecimal platformFee) { this.platformFee = platformFee; }
    }

    public static class OwnerRevenueDto {
        private BigDecimal totalRevenue;
        private BigDecimal platformFee;
        private BigDecimal netEarnings;
        private BigDecimal monthlyRevenue;
        private BigDecimal monthlyNet;
        private BigDecimal weeklyRevenue;
        private BigDecimal weeklyNet;
        private long completedRentals;
        private long activeRentals;
        private List<CarRevenueSummary> carRevenueList = new ArrayList<>();
        private List<MonthlyRevenueTrend> monthlyTrends = new ArrayList<>();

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
            public String getCarName() { return carName; }
            public String getBrandName() { return brandName; }
            public String getRegistrationNumber() { return registrationNumber; }
            public String getImageUrl() { return imageUrl; }
            public long getTotalBookings() { return totalBookings; }
            public long getCompletedBookings() { return completedBookings; }
            public BigDecimal getGrossRevenue() { return grossRevenue; }
            public BigDecimal getNetEarnings() { return netEarnings; }
        }

        public static class MonthlyRevenueTrend {
            private String monthName;
            private BigDecimal gross;
            private BigDecimal net;
            private long bookingCount;

            public MonthlyRevenueTrend(String monthName, BigDecimal gross, BigDecimal net, long bookingCount) {
                this.monthName = monthName;
                this.gross = gross;
                this.net = net;
                this.bookingCount = bookingCount;
            }

            public String getMonthName() { return monthName; }
            public BigDecimal getGross() { return gross; }
            public BigDecimal getNet() { return net; }
            public long getBookingCount() { return bookingCount; }
        }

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

    public static class OwnerAnalyticsDto {
        private long totalCars;
        private long activeCars;
        private long inactiveCars;
        private long totalBookings;
        private long pendingBookings;
        private long approvedBookings;
        private long completedBookings;
        private long cancelledBookings;
        private long rejectedBookings;
        private double utilizationRate;
        private double approvalRate;
        private double completionRate;
        private BigDecimal totalGrossRevenue;
        private BigDecimal totalNetEarnings;
        private BigDecimal averageBookingValue;
        private String mostRentedCar;
        private long mostRentedCarBookings;
        private String highestRevenueCar;
        private BigDecimal highestRevenueCarAmount;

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
    }

    public static class AdminDashboardStatsDto {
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
        private BigDecimal platformCommission;
        private BigDecimal ownerPayouts;
        private Double commissionRate = 15.0;
        private boolean partialStats = false;
        private List<BookingResponse> recentBookings = new ArrayList<>();

        public long getTotalCars() { return totalCars; }
        public void setTotalCars(long totalCars) { this.totalCars = totalCars; }
        public long getAvailableCars() { return availableCars; }
        public void setAvailableCars(long availableCars) { this.availableCars = availableCars; }
        public long getTotalGarages() { return totalGarages; }
        public void setTotalGarages(long totalGarages) { this.totalGarages = totalGarages; }
        public long getPendingGarages() { return pendingGarages; }
        public void setPendingGarages(long pendingGarages) { this.pendingGarages = pendingGarages; }
        public long getTotalOwners() { return totalOwners; }
        public void setTotalOwners(long totalOwners) { this.totalOwners = totalOwners; }
        public long getTotalBookings() { return totalBookings; }
        public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }
        public long getPendingBookings() { return pendingBookings; }
        public void setPendingBookings(long pendingBookings) { this.pendingBookings = pendingBookings; }
        public long getActiveBookings() { return activeBookings; }
        public void setActiveBookings(long activeBookings) { this.activeBookings = activeBookings; }
        public long getTotalCustomers() { return totalCustomers; }
        public void setTotalCustomers(long totalCustomers) { this.totalCustomers = totalCustomers; }
        public BigDecimal getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
        public BigDecimal getPlatformCommission() { return platformCommission; }
        public void setPlatformCommission(BigDecimal platformCommission) { this.platformCommission = platformCommission; }
        public BigDecimal getOwnerPayouts() { return ownerPayouts; }
        public void setOwnerPayouts(BigDecimal ownerPayouts) { this.ownerPayouts = ownerPayouts; }
        public Double getCommissionRate() { return commissionRate; }
        public void setCommissionRate(Double commissionRate) { this.commissionRate = commissionRate; }
        public boolean isPartialStats() { return partialStats; }
        public void setPartialStats(boolean partialStats) { this.partialStats = partialStats; }
        public List<BookingResponse> getRecentBookings() { return recentBookings; }
        public void setRecentBookings(List<BookingResponse> recentBookings) { this.recentBookings = recentBookings; }
    }

    public static class AdminAnalyticsDto {
        private BigDecimal totalGrossRevenue;
        private BigDecimal platformCommissionEarnings;
        private BigDecimal partnerPayoutsTotal;
        private Double commissionRate = 15.0;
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

            public MonthlyMetric(String month, long bookings, BigDecimal revenue, BigDecimal platformCommission, BigDecimal partnerPayouts) {
                this.month = month;
                this.bookings = bookings;
                this.revenue = revenue;
                this.platformCommission = platformCommission;
                this.partnerPayouts = partnerPayouts;
            }

            public String getMonth() { return month; }
            public long getBookings() { return bookings; }
            public BigDecimal getRevenue() { return revenue; }
            public BigDecimal getPlatformCommission() { return platformCommission; }
            public BigDecimal getPartnerPayouts() { return partnerPayouts; }
        }

        public BigDecimal getTotalGrossRevenue() { return totalGrossRevenue; }
        public void setTotalGrossRevenue(BigDecimal totalGrossRevenue) { this.totalGrossRevenue = totalGrossRevenue; }
        public BigDecimal getPlatformCommissionEarnings() { return platformCommissionEarnings; }
        public void setPlatformCommissionEarnings(BigDecimal platformCommissionEarnings) { this.platformCommissionEarnings = platformCommissionEarnings; }
        public BigDecimal getPartnerPayoutsTotal() { return partnerPayoutsTotal; }
        public void setPartnerPayoutsTotal(BigDecimal partnerPayoutsTotal) { this.partnerPayoutsTotal = partnerPayoutsTotal; }
        public Double getCommissionRate() { return commissionRate; }
        public void setCommissionRate(Double commissionRate) { this.commissionRate = commissionRate; }
        public long getTotalBookingsCount() { return totalBookingsCount; }
        public void setTotalBookingsCount(long totalBookingsCount) { this.totalBookingsCount = totalBookingsCount; }
        public long getTotalVehiclesCount() { return totalVehiclesCount; }
        public void setTotalVehiclesCount(long totalVehiclesCount) { this.totalVehiclesCount = totalVehiclesCount; }
        public long getTotalGaragesCount() { return totalGaragesCount; }
        public void setTotalGaragesCount(long totalGaragesCount) { this.totalGaragesCount = totalGaragesCount; }
        public long getTotalUsersCount() { return totalUsersCount; }
        public void setTotalUsersCount(long totalUsersCount) { this.totalUsersCount = totalUsersCount; }
        public Map<String, Long> getBookingStatusDistribution() { return bookingStatusDistribution; }
        public void setBookingStatusDistribution(Map<String, Long> bookingStatusDistribution) { this.bookingStatusDistribution = bookingStatusDistribution; }
        public Map<String, Long> getGarageStatusDistribution() { return garageStatusDistribution; }
        public void setGarageStatusDistribution(Map<String, Long> garageStatusDistribution) { this.garageStatusDistribution = garageStatusDistribution; }
        public Map<String, Long> getFuelTypeDistribution() { return fuelTypeDistribution; }
        public void setFuelTypeDistribution(Map<String, Long> fuelTypeDistribution) { this.fuelTypeDistribution = fuelTypeDistribution; }
        public Map<String, Long> getTransmissionDistribution() { return transmissionDistribution; }
        public void setTransmissionDistribution(Map<String, Long> transmissionDistribution) { this.transmissionDistribution = transmissionDistribution; }
        public Map<String, Long> getCityGarageDistribution() { return cityGarageDistribution; }
        public void setCityGarageDistribution(Map<String, Long> cityGarageDistribution) { this.cityGarageDistribution = cityGarageDistribution; }
        public List<MonthlyMetric> getMonthlyTrends() { return monthlyTrends; }
        public void setMonthlyTrends(List<MonthlyMetric> monthlyTrends) { this.monthlyTrends = monthlyTrends; }
    }
}
