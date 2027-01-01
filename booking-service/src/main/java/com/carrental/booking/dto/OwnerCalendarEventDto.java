package com.carrental.booking.dto;

import com.carrental.booking.entity.Booking;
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

    public OwnerCalendarEventDto(Long carId, String carName, String brandName,
                                 String registrationNumber, String imageUrl, Boolean available) {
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
        public Long getCustomerId() { return customerId; }
        public String getCustomerName() { return customerName; }
        public String getCustomerEmail() { return customerEmail; }
        public String getCustomerPhone() { return customerPhone; }
        public LocalDate getFromDate() { return fromDate; }
        public LocalDate getToDate() { return toDate; }
        public Integer getDays() { return days; }
        public BigDecimal getTotalPrice() { return totalPrice; }
        public Booking.BookingStatus getStatus() { return status; }
        public Booking.PaymentStatus getPaymentStatus() { return paymentStatus; }
        public String getPickupLocation() { return pickupLocation; }
        public String getReturnLocation() { return returnLocation; }
    }

    public Long getCarId() { return carId; }
    public String getCarName() { return carName; }
    public String getBrandName() { return brandName; }
    public String getRegistrationNumber() { return registrationNumber; }
    public String getImageUrl() { return imageUrl; }
    public Boolean getAvailable() { return available; }
    public List<CalendarBookingSlot> getBookings() { return bookings; }
    public void setBookings(List<CalendarBookingSlot> bookings) { this.bookings = bookings; }
}
