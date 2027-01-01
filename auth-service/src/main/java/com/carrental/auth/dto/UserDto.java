package com.carrental.auth.dto;

import com.carrental.auth.entity.User;
import com.carrental.auth.exception.BadRequestException;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public class UserDto {

    private Long id;

    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    private String email;

    @Size(max = 20, message = "Phone number must be at most 20 characters")
    private String phone;

    @Size(max = 255, message = "Address must be at most 255 characters")
    private String address;

    private User.Role role;
    private Boolean blocked;
    private String blockReason;
    private LocalDateTime createdAt;

    public static UserDto fromEntity(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setAddress(user.getAddress());
        dto.setRole(user.getRole());
        dto.setBlocked(Boolean.TRUE.equals(user.getBlocked()));
        dto.setBlockReason(user.getBlockReason());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    public static void applyProfileUpdates(User user, UserDto updateDto) {
        if (updateDto.getName() != null) {
            String trimmedName = updateDto.getName().trim();
            if (trimmedName.length() < 2) {
                throw new BadRequestException("Name must be between 2 and 100 characters");
            }
            user.setName(trimmedName);
        }
        if (updateDto.getPhone() != null) {
            user.setPhone(updateDto.getPhone().trim());
        }
        if (updateDto.getAddress() != null) {
            user.setAddress(updateDto.getAddress().trim());
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public User.Role getRole() { return role; }
    public void setRole(User.Role role) { this.role = role; }
    public Boolean getBlocked() { return blocked; }
    public void setBlocked(Boolean blocked) { this.blocked = blocked; }
    public String getBlockReason() { return blockReason; }
    public void setBlockReason(String blockReason) { this.blockReason = blockReason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
