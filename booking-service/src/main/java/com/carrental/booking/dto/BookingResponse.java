package com.carrental.booking.dto;

import com.carrental.booking.entity.Booking;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class BookingResponse {
    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    private String userPhone;
    private Long carId;
    private String carName;
    private String brandName;
    private String registrationNumber;
    private Long garageId;
    private String garageName;
    private String garageCity;
    private String garageAddress;
    private String carImageUrl;
    private BigDecimal pricePerDay;
    private LocalDate fromDate;
    private LocalDate toDate;
    private Integer days;
    private BigDecimal totalPrice;
    private Booking.BookingStatus status;
    private Booking.PaymentStatus paymentStatus;
    private String pickupLocation;
    private String returnLocation;
    private String notes;
    private LocalDateTime createdAt;

    public static BookingResponse fromEntity(Booking b) {
        BookingResponse r = new BookingResponse();
        r.setId(b.getId());
        r.setUserId(b.getUserId());
        r.setUserName(b.getUserName());
        r.setUserEmail(b.getUserEmail());
        r.setUserPhone(b.getUserPhone());
        r.setCarId(b.getCarId());
        r.setCarName(b.getCarName());
        r.setBrandName(b.getBrandName());
        r.setRegistrationNumber(b.getRegistrationNumber());
        r.setCarImageUrl(b.getCarImageUrl());
        r.setPricePerDay(b.getPricePerDay());
        r.setGarageId(b.getGarageId());
        r.setGarageName(b.getGarageName());
        r.setGarageCity(b.getGarageCity());
        r.setGarageAddress(b.getGarageAddress());
        r.setFromDate(b.getFromDate());
        r.setToDate(b.getToDate());
        r.setDays(b.getDays());
        r.setTotalPrice(b.getTotalPrice());
        r.setStatus(b.getStatus());
        r.setPaymentStatus(b.getPaymentStatus());
        r.setPickupLocation(b.getPickupLocation());
        r.setReturnLocation(b.getReturnLocation());
        r.setNotes(b.getNotes());
        r.setCreatedAt(b.getCreatedAt());
        return r;
    }

    @JsonProperty("startDate")
    public LocalDate getStartDate() { return fromDate; }

    @JsonProperty("endDate")
    public LocalDate getEndDate() { return toDate; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public String getUserPhone() { return userPhone; }
    public void setUserPhone(String userPhone) { this.userPhone = userPhone; }
    public Long getCarId() { return carId; }
    public void setCarId(Long carId) { this.carId = carId; }
    public String getCarName() { return carName; }
    public void setCarName(String carName) { this.carName = carName; }
    public String getBrandName() { return brandName; }
    public void setBrandName(String brandName) { this.brandName = brandName; }
    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
    public Long getGarageId() { return garageId; }
    public void setGarageId(Long garageId) { this.garageId = garageId; }
    public String getGarageName() { return garageName; }
    public void setGarageName(String garageName) { this.garageName = garageName; }
    public String getGarageCity() { return garageCity; }
    public void setGarageCity(String garageCity) { this.garageCity = garageCity; }
    public String getGarageAddress() { return garageAddress; }
    public void setGarageAddress(String garageAddress) { this.garageAddress = garageAddress; }
    public String getCarImageUrl() { return carImageUrl; }
    public void setCarImageUrl(String carImageUrl) { this.carImageUrl = carImageUrl; }
    public BigDecimal getPricePerDay() { return pricePerDay; }
    public void setPricePerDay(BigDecimal pricePerDay) { this.pricePerDay = pricePerDay; }
    public LocalDate getFromDate() { return fromDate; }
    public void setFromDate(LocalDate fromDate) { this.fromDate = fromDate; }
    public LocalDate getToDate() { return toDate; }
    public void setToDate(LocalDate toDate) { this.toDate = toDate; }
    public Integer getDays() { return days; }
    public void setDays(Integer days) { this.days = days; }
    public BigDecimal getTotalPrice() { return totalPrice; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
    public Booking.BookingStatus getStatus() { return status; }
    public void setStatus(Booking.BookingStatus status) { this.status = status; }
    public Booking.PaymentStatus getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(Booking.PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; }
    public String getPickupLocation() { return pickupLocation; }
    public void setPickupLocation(String pickupLocation) { this.pickupLocation = pickupLocation; }
    public String getReturnLocation() { return returnLocation; }
    public void setReturnLocation(String returnLocation) { this.returnLocation = returnLocation; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
