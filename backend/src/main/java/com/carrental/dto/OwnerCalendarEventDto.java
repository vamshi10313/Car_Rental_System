package com.carrental.dto;

import com.carrental.entity.Booking;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class OwnerCalendarEventDto {

    private Long carId;
    private String carName;
    private String brandName;
    private String registrationNumber;
    private String imageUrl;
    private Boolean available;
    private List<CalendarBookingSlot> bookings = new ArrayList<>();

    public OwnerCalendarEventDto() {
    }

    public OwnerCalendarEventDto(Long carId, String carName, String brandName, String registrationNumber, String imageUrl, Boolean available) {
        this.carId = carId;
        this.carName = carName;
        this.brandName = brandName;
        this.registrationNumber = registrationNumber;
        this.imageUrl = imageUrl;
        this.available = available;
    }

    public static class CalendarBookingSlot {
        private Long bookingId;
        private Long customerId;
        private String customerName;
        private String customerEmail;
        private String customerPhone;
        private LocalDate fromDate;
        private LocalDate toDate;
        private Integer days;
        private BigDecimal totalPrice;
        private Booking.BookingStatus status;
        private Booking.PaymentStatus paymentStatus;
        private String pickupLocation;
        private String returnLocation;

        public CalendarBookingSlot() {
        }

        public CalendarBookingSlot(Long bookingId, Long customerId, String customerName, String customerEmail, String customerPhone,
                                   LocalDate fromDate, LocalDate toDate, Integer days, BigDecimal totalPrice,
                                   Booking.BookingStatus status, Booking.PaymentStatus paymentStatus,
                                   String pickupLocation, String returnLocation) {
            this.bookingId = bookingId;
            this.customerId = customerId;
            this.customerName = customerName;
            this.customerEmail = customerEmail;
            this.customerPhone = customerPhone;
            this.fromDate = fromDate;
            this.toDate = toDate;
            this.days = days;
            this.totalPrice = totalPrice;
            this.status = status;
            this.paymentStatus = paymentStatus;
            this.pickupLocation = pickupLocation;
            this.returnLocation = returnLocation;
        }

        public Long getBookingId() { return bookingId; }
        public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
        public Long getCustomerId() { return customerId; }
        public void setCustomerId(Long customerId) { this.customerId = customerId; }
        public String getCustomerName() { return customerName; }
        public void setCustomerName(String customerName) { this.customerName = customerName; }
        public String getCustomerEmail() { return customerEmail; }
        public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
        public String getCustomerPhone() { return customerPhone; }
        public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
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
    public Boolean getAvailable() { return available; }
    public void setAvailable(Boolean available) { this.available = available; }
    public List<CalendarBookingSlot> getBookings() { return bookings; }
    public void setBookings(List<CalendarBookingSlot> bookings) { this.bookings = bookings; }
}
