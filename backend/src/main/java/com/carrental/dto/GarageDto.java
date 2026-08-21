package com.carrental.dto;

import com.carrental.entity.Garage;
import java.time.LocalDateTime;

public class GarageDto {

    private Long id;
    private Long ownerId;
    private String ownerName;
    private String ownerEmail;
    private String name;
    private String description;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private Double latitude;
    private Double longitude;
    private String phone;
    private String email;
    private String imageUrl;
    private Garage.GarageStatus status;
    private int totalCars;
    private LocalDateTime createdAt;

    public GarageDto() {
    }

    public GarageDto(Long id, Long ownerId, String ownerName, String ownerEmail,
                     String name, String description, String address, String city,
                     String state, String pincode, Double latitude, Double longitude,
                     String phone, String email, String imageUrl, Garage.GarageStatus status,
                     int totalCars, LocalDateTime createdAt) {
        this.id = id;
        this.ownerId = ownerId;
        this.ownerName = ownerName;
        this.ownerEmail = ownerEmail;
        this.name = name;
        this.description = description;
        this.address = address;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
        this.latitude = latitude;
        this.longitude = longitude;
        this.phone = phone;
        this.email = email;
        this.imageUrl = imageUrl;
        this.status = status;
        this.totalCars = totalCars;
        this.createdAt = createdAt;
    }

    public static GarageDto fromEntity(Garage garage, int totalCars) {
        if (garage == null) return null;
        return new GarageDto(
                garage.getId(),
                garage.getOwner() != null ? garage.getOwner().getId() : null,
                garage.getOwner() != null ? garage.getOwner().getName() : null,
                garage.getOwner() != null ? garage.getOwner().getEmail() : null,
                garage.getName(),
                garage.getDescription(),
                garage.getAddress(),
                garage.getCity(),
                garage.getState(),
                garage.getPincode(),
                garage.getLatitude(),
                garage.getLongitude(),
                garage.getPhone(),
                garage.getEmail(),
                garage.getImageUrl(),
                garage.getStatus(),
                totalCars,
                garage.getCreatedAt()
        );
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        this.ownerName = ownerName;
    }

    public String getOwnerEmail() {
        return ownerEmail;
    }

    public void setOwnerEmail(String ownerEmail) {
        this.ownerEmail = ownerEmail;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Garage.GarageStatus getStatus() {
        return status;
    }

    public void setStatus(Garage.GarageStatus status) {
        this.status = status;
    }

    public int getTotalCars() {
        return totalCars;
    }

    public void setTotalCars(int totalCars) {
        this.totalCars = totalCars;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
