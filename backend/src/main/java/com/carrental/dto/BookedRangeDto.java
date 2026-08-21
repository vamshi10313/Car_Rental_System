package com.carrental.dto;

import java.time.LocalDate;

public class BookedRangeDto {

    private LocalDate fromDate;
    private LocalDate toDate;
    private String status;

    public BookedRangeDto() {}

    public BookedRangeDto(LocalDate fromDate, LocalDate toDate, String status) {
        this.fromDate = fromDate;
        this.toDate = toDate;
        this.status = status;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
