package com.carrental.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "cars")
public class Car {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name; // e.g., "Model 3", "C-Class", "Camry"

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "brand_id", nullable = false)
    private Brand brand;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "garage_id", nullable = false)
    private Garage garage;

    @Column(name = "registration_number")
    private String registrationNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "car_type")
    private CarType carType = CarType.SEDAN; // SEDAN, SUV, COUPE, HATCHBACK, LUXURY, CONVERTIBLE

    @Column(name = "model_year")
    private Integer modelYear;

    private String color;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Transmission transmission; // AUTOMATIC, MANUAL

    @Enumerated(EnumType.STRING)
    @Column(name = "fuel_type", nullable = false)
    private FuelType fuelType; // PETROL, DIESEL, ELECTRIC, HYBRID

    @Column(name = "seating_capacity")
    private Integer seatingCapacity;

    @Column(name = "price_per_day", nullable = false)
    private BigDecimal pricePerDay;

    @Column(length = 2000)
    private String description;

    @Column(name = "image_url", length = 1000)
    private String imageUrl;

    @Column(nullable = false)
    private Boolean available = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum Transmission {
        AUTOMATIC,
        MANUAL
    }

    public enum FuelType {
        PETROL,
        DIESEL,
        ELECTRIC,
        HYBRID
    }

    public enum CarType {
        SEDAN,
        SUV,
        COUPE,
        HATCHBACK,
        LUXURY,
        CONVERTIBLE
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.available == null) {
            this.available = true;
        }
        if (this.carType == null) {
            this.carType = CarType.SEDAN;
        }
    }

    public Car() {
    }

    public Car(Long id, String name, Brand brand, Integer modelYear, String color,
               Transmission transmission, FuelType fuelType, Integer seatingCapacity,
               BigDecimal pricePerDay, String description, String imageUrl, Boolean available) {
        this.id = id;
        this.name = name;
        this.brand = brand;
        this.modelYear = modelYear;
        this.color = color;
        this.transmission = transmission;
        this.fuelType = fuelType;
        this.seatingCapacity = seatingCapacity;
        this.pricePerDay = pricePerDay;
        this.description = description;
        this.imageUrl = imageUrl;
        this.available = available;
    }

    public Car(Long id, String name, Brand brand, Garage garage, String registrationNumber,
               CarType carType, Integer modelYear, String color,
               Transmission transmission, FuelType fuelType, Integer seatingCapacity,
               BigDecimal pricePerDay, String description, String imageUrl, Boolean available) {
        this.id = id;
        this.name = name;
        this.brand = brand;
        this.garage = garage;
        this.registrationNumber = registrationNumber;
        this.carType = carType;
        this.modelYear = modelYear;
        this.color = color;
        this.transmission = transmission;
        this.fuelType = fuelType;
        this.seatingCapacity = seatingCapacity;
        this.pricePerDay = pricePerDay;
        this.description = description;
        this.imageUrl = imageUrl;
        this.available = available;
    }

    // Getters and Setters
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

    public Brand getBrand() {
        return brand;
    }

    public void setBrand(Brand brand) {
        this.brand = brand;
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

    public Transmission getTransmission() {
        return transmission;
    }

    public void setTransmission(Transmission transmission) {
        this.transmission = transmission;
    }

    public FuelType getFuelType() {
        return fuelType;
    }

    public void setFuelType(FuelType fuelType) {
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

    public Garage getGarage() {
        return garage;
    }

    public void setGarage(Garage garage) {
        this.garage = garage;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public CarType getCarType() {
        return carType;
    }

    public void setCarType(CarType carType) {
        this.carType = carType;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
