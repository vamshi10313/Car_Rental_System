package com.carrental.dto;

import com.carrental.entity.Car;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.util.List;

public class CarDto {

    private Long id;

    @NotBlank(message = "Car name is required")
    private String name;

    @NotNull(message = "Brand ID is required")
    private Long brandId;

    private String brandName;

    private Long garageId;

    private String garageName;

    private String garageCity;

    private String garageAddress;

    private String registrationNumber;

    private Car.CarType carType;

    private Integer modelYear;

    private String color;

    @NotNull(message = "Transmission type is required")
    private Car.Transmission transmission;

    @NotNull(message = "Fuel type is required")
    private Car.FuelType fuelType;

    private Integer seatingCapacity;

    @NotNull(message = "Price per day is required")
    @Positive(message = "Price must be positive")
    private BigDecimal pricePerDay;

    private String description;

    private String imageUrl;

    private Boolean available = true;

    private Boolean isCurrentlyBooked = false;

    private Boolean isUnderMaintenance = false;

    private List<BookedRangeDto> bookedDateRanges;

    public CarDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Long getBrandId() {
        return brandId;
    }

    public void setBrandId(Long brandId) {
        this.brandId = brandId;
    }

    public String getBrandName() {
        return brandName;
    }

    public void setBrandName(String brandName) {
        this.brandName = brandName;
    }

    public Integer getModelYear() {
        return modelYear;
    }

    public void setModelYear(Integer modelYear) {
        this.modelYear = modelYear;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public Car.Transmission getTransmission() {
        return transmission;
    }

    public void setTransmission(Car.Transmission transmission) {
        this.transmission = transmission;
    }

    public Car.FuelType getFuelType() {
        return fuelType;
    }

    public void setFuelType(Car.FuelType fuelType) {
        this.fuelType = fuelType;
    }

    public Integer getSeatingCapacity() {
        return seatingCapacity;
    }

    public void setSeatingCapacity(Integer seatingCapacity) {
        this.seatingCapacity = seatingCapacity;
    }

    public BigDecimal getPricePerDay() {
        return pricePerDay;
    }

    public void setPricePerDay(BigDecimal pricePerDay) {
        this.pricePerDay = pricePerDay;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Boolean getAvailable() {
        return available;
    }

    public void setAvailable(Boolean available) {
        this.available = available;
    }

    public Long getGarageId() {
        return garageId;
    }

    public void setGarageId(Long garageId) {
        this.garageId = garageId;
    }

    public String getGarageName() {
        return garageName;
    }

    public void setGarageName(String garageName) {
        this.garageName = garageName;
    }

    public String getGarageCity() {
        return garageCity;
    }

    public void setGarageCity(String garageCity) {
        this.garageCity = garageCity;
    }

    public String getGarageAddress() {
        return garageAddress;
    }

    public void setGarageAddress(String garageAddress) {
        this.garageAddress = garageAddress;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public Car.CarType getCarType() {
        return carType;
    }

    public void setCarType(Car.CarType carType) {
        this.carType = carType;
    }

    public Boolean getIsCurrentlyBooked() {
        return isCurrentlyBooked;
    }

    public void setIsCurrentlyBooked(Boolean isCurrentlyBooked) {
        this.isCurrentlyBooked = isCurrentlyBooked;
    }

    public Boolean getIsUnderMaintenance() {
        return isUnderMaintenance;
    }

    public void setIsUnderMaintenance(Boolean isUnderMaintenance) {
        this.isUnderMaintenance = isUnderMaintenance;
    }

    public List<BookedRangeDto> getBookedDateRanges() {
        return bookedDateRanges;
    }

    public void setBookedDateRanges(List<BookedRangeDto> bookedDateRanges) {
        this.bookedDateRanges = bookedDateRanges;
    }
}
