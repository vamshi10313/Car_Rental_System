package com.carrental.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ExternalModels {

    public static class UserDto {
        private Long id;
        private String name;
        private String email;
        private String phone;
        private String role;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }

    public static class CarDto {
        private Long id;
        private String name;
        private String brandName;
        private String registrationNumber;
        private Long garageId;
        private Long ownerId;
        private String garageName;
        private String garageCity;
        private String garageAddress;
        private String garageStatus;
        private BigDecimal pricePerDay;
        private String imageUrl;
        private Boolean available;
        private Boolean removedByAdmin;
        private Boolean ownerBlocked;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getBrandName() { return brandName; }
        public void setBrandName(String brandName) { this.brandName = brandName; }
        public String getRegistrationNumber() { return registrationNumber; }
        public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
        public Long getGarageId() { return garageId; }
        public void setGarageId(Long garageId) { this.garageId = garageId; }
        public Long getOwnerId() { return ownerId; }
        public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }
        public String getGarageName() { return garageName; }
        public void setGarageName(String garageName) { this.garageName = garageName; }
        public String getGarageCity() { return garageCity; }
        public void setGarageCity(String garageCity) { this.garageCity = garageCity; }
        public String getGarageAddress() { return garageAddress; }
        public void setGarageAddress(String garageAddress) { this.garageAddress = garageAddress; }
        public String getGarageStatus() { return garageStatus; }
        public void setGarageStatus(String garageStatus) { this.garageStatus = garageStatus; }
        public BigDecimal getPricePerDay() { return pricePerDay; }
        public void setPricePerDay(BigDecimal pricePerDay) { this.pricePerDay = pricePerDay; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public Boolean getAvailable() { return available; }
        public void setAvailable(Boolean available) { this.available = available; }
        public Boolean getRemovedByAdmin() { return removedByAdmin; }
        public void setRemovedByAdmin(Boolean removedByAdmin) { this.removedByAdmin = removedByAdmin; }
        public Boolean getOwnerBlocked() { return ownerBlocked; }
        public void setOwnerBlocked(Boolean ownerBlocked) { this.ownerBlocked = ownerBlocked; }
    }

    public static class GarageDto {
        private Long id;
        private Long ownerId;
        private String name;
        private String status;
        private Boolean ownerBlocked;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getOwnerId() { return ownerId; }
        public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Boolean getOwnerBlocked() { return ownerBlocked; }
        public void setOwnerBlocked(Boolean ownerBlocked) { this.ownerBlocked = ownerBlocked; }
    }

    public static class PaymentRequest {
        private Long bookingId;
        private Long userId;
        private BigDecimal amount;
        private String paymentMethod = "SIMULATED_CARD";

        public PaymentRequest() {}

        public PaymentRequest(Long bookingId, Long userId, BigDecimal amount) {
            this.bookingId = bookingId;
            this.userId = userId;
            this.amount = amount;
        }

        public Long getBookingId() { return bookingId; }
        public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    }

    public static class PaymentDto {
        private Long id;
        private Long bookingId;
        private Long userId;
        private BigDecimal amount;
        private String status;
        private String transactionRef;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getBookingId() { return bookingId; }
        public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getTransactionRef() { return transactionRef; }
        public void setTransactionRef(String transactionRef) { this.transactionRef = transactionRef; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }
}
