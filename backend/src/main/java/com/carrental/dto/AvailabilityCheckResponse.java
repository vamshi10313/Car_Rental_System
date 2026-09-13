package com.carrental.dto;

import java.math.BigDecimal;

public class AvailabilityCheckResponse {

    private boolean available;
    private String message;
    private int days;
    private BigDecimal pricePerDay;
    private BigDecimal totalAmount;

    public AvailabilityCheckResponse() {
    }

    public AvailabilityCheckResponse(boolean available, String message, int days, BigDecimal pricePerDay, BigDecimal totalAmount) {
        this.available = available;
        this.message = message;
        this.days = days;
        this.pricePerDay = pricePerDay;
        this.totalAmount = totalAmount;
    }

    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public int getDays() {
        return days;
    }

    public void setDays(int days) {
        this.days = days;
    }

    public BigDecimal getPricePerDay() {
        return pricePerDay;
    }

    public void setPricePerDay(BigDecimal pricePerDay) {
        this.pricePerDay = pricePerDay;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }
}
