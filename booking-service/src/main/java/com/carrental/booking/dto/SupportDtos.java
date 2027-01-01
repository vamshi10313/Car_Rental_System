package com.carrental.booking.dto;

import com.carrental.booking.entity.Complaint;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class SupportDtos {

    public static class ReviewRequest {
        @NotNull(message = "Booking ID is required")
        private Long bookingId;

        @NotNull(message = "Rating is required")
        @Min(value = 1, message = "Rating must be at least 1")
        @Max(value = 5, message = "Rating must be at most 5")
        private Integer rating;

        @NotBlank(message = "Review comment is required")
        @Size(max = 1000)
        private String comment;

        public Long getBookingId() { return bookingId; }
        public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
        public Integer getRating() { return rating; }
        public void setRating(Integer rating) { this.rating = rating; }
        public String getComment() { return comment; }
        public void setComment(String comment) { this.comment = comment; }
    }

    public static class ComplaintRequest {
        @NotNull(message = "Booking ID is required")
        private Long bookingId;

        @NotBlank(message = "Subject is required")
        @Size(max = 150)
        private String subject;

        @NotBlank(message = "Description is required")
        @Size(max = 2000)
        private String description;

        public Long getBookingId() { return bookingId; }
        public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public static class ResolveComplaintRequest {
        @NotNull(message = "Status is required")
        private Complaint.ComplaintStatus status;

        @NotBlank(message = "Admin response is required")
        @Size(max = 1000)
        private String adminResponse;

        public Complaint.ComplaintStatus getStatus() { return status; }
        public void setStatus(Complaint.ComplaintStatus status) { this.status = status; }
        public String getAdminResponse() { return adminResponse; }
        public void setAdminResponse(String adminResponse) { this.adminResponse = adminResponse; }
    }
}
