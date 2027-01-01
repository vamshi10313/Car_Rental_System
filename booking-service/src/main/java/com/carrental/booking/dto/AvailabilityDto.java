package com.carrental.booking.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public class AvailabilityDto {

    public static class Request {
        @NotNull(message = "Car ID is required")
        private Long carId;

        @NotNull(message = "Start date is required")
        @JsonAlias({"startDate", "fromDate"})
        private LocalDate fromDate;

        @NotNull(message = "End date is required")
        @JsonAlias({"endDate", "toDate"})
        private LocalDate toDate;

        public Long getCarId() { return carId; }
        public void setCarId(Long carId) { this.carId = carId; }
        public LocalDate getFromDate() { return fromDate; }
        public void setFromDate(LocalDate fromDate) { this.fromDate = fromDate; }
        public LocalDate getToDate() { return toDate; }
        public void setToDate(LocalDate toDate) { this.toDate = toDate; }
    }

    public static class Response {
        private boolean available;
        private String message;
        private int days;
        private BigDecimal pricePerDay;
        private BigDecimal totalAmount;

        public Response() {}

        public Response(boolean available, String message, int days, BigDecimal pricePerDay, BigDecimal totalAmount) {
            this.available = available;
            this.message = message;
            this.days = days;
            this.pricePerDay = pricePerDay;
            this.totalAmount = totalAmount;
        }

        public boolean isAvailable() { return available; }
        public void setAvailable(boolean available) { this.available = available; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public int getDays() { return days; }
        public void setDays(int days) { this.days = days; }
        public BigDecimal getPricePerDay() { return pricePerDay; }
        public void setPricePerDay(BigDecimal pricePerDay) { this.pricePerDay = pricePerDay; }
        public BigDecimal getTotalAmount() { return totalAmount; }
        public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    }

    public static class BookedRangeDto {
        private LocalDate fromDate;
        private LocalDate toDate;
        private String status;

        public BookedRangeDto() {}

        public BookedRangeDto(LocalDate fromDate, LocalDate toDate, String status) {
            this.fromDate = fromDate;
            this.toDate = toDate;
            this.status = status;
        }

        public LocalDate getFromDate() { return fromDate; }
        public void setFromDate(LocalDate fromDate) { this.fromDate = fromDate; }
        public LocalDate getToDate() { return toDate; }
        public void setToDate(LocalDate toDate) { this.toDate = toDate; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
