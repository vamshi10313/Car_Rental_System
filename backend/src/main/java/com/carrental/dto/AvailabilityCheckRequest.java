package com.carrental.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class AvailabilityCheckRequest {

    @NotNull(message = "Car ID is required")
    private Long carId;

    @NotNull(message = "Pickup date is required")
    @FutureOrPresent(message = "Pickup date cannot be in the past")
    @JsonAlias({"startDate", "fromDate"})
    private LocalDate fromDate;

    @NotNull(message = "Return date is required")
    @JsonAlias({"endDate", "toDate"})
    private LocalDate toDate;

    public AvailabilityCheckRequest() {
    }

    public AvailabilityCheckRequest(Long carId, LocalDate fromDate, LocalDate toDate) {
        this.carId = carId;
        this.fromDate = fromDate;
        this.toDate = toDate;
    }

    public Long getCarId() {
        return carId;
    }

    public void setCarId(Long carId) {
        this.carId = carId;
    }

    public LocalDate getFromDate() {
        return fromDate;
    }

    public void setFromDate(LocalDate fromDate) {
        this.fromDate = fromDate;
    }

    public LocalDate getToDate() {
        return toDate;
    }

    public void setToDate(LocalDate toDate) {
        this.toDate = toDate;
    }

    public LocalDate getStartDate() {
        return fromDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.fromDate = startDate;
    }

    public LocalDate getEndDate() {
        return toDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.toDate = endDate;
    }
}

