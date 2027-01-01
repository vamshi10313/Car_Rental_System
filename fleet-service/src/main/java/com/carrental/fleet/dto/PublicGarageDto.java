package com.carrental.fleet.dto;

import com.carrental.fleet.entity.Garage;
import java.time.LocalDateTime;

/**
 * Public-safe garage projection exposed on unauthenticated catalog endpoints.
 * Omits ownerEmail, ownerId, internal block flags, and moderation reasons.
 */
public class PublicGarageDto {
    private Long id;
    private String ownerName;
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

    public static PublicGarageDto fromEntity(Garage g, int totalCars) {
        if (g == null) return null;
        PublicGarageDto dto = new PublicGarageDto();
        dto.setId(g.getId());
        dto.setOwnerName(g.getOwnerName());
        dto.setName(g.getName());
        dto.setDescription(g.getDescription());
        dto.setAddress(g.getAddress());
        dto.setCity(g.getCity());
        dto.setState(g.getState());
        dto.setPincode(g.getPincode());
        dto.setLatitude(g.getLatitude());
        dto.setLongitude(g.getLongitude());
        dto.setPhone(g.getPhone());
        dto.setEmail(g.getEmail());
        dto.setImageUrl(g.getImageUrl());
        dto.setStatus(g.getStatus());
        dto.setTotalCars(totalCars);
        dto.setCreatedAt(g.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public Garage.GarageStatus getStatus() { return status; }
    public void setStatus(Garage.GarageStatus status) { this.status = status; }
    public int getTotalCars() { return totalCars; }
    public void setTotalCars(int totalCars) { this.totalCars = totalCars; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
