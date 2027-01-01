package com.carrental.booking.service;

import com.carrental.booking.client.AuthClient;
import com.carrental.booking.dto.ExternalModels.UserDto;
import com.carrental.booking.dto.PageResponse;
import com.carrental.booking.dto.SupportDtos.*;
import com.carrental.booking.entity.Booking;
import com.carrental.booking.entity.Complaint;
import com.carrental.booking.entity.Review;
import com.carrental.booking.exception.BadRequestException;
import com.carrental.booking.exception.ResourceNotFoundException;
import feign.FeignException;
import com.carrental.booking.repository.BookingRepository;
import com.carrental.booking.repository.ComplaintRepository;
import com.carrental.booking.repository.ReviewRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class SupportService {

    private final ReviewRepository reviewRepository;
    private final ComplaintRepository complaintRepository;
    private final BookingRepository bookingRepository;
    private final AuthClient authClient;

    public SupportService(ReviewRepository reviewRepository,
                          ComplaintRepository complaintRepository,
                          BookingRepository bookingRepository,
                          AuthClient authClient) {
        this.reviewRepository = reviewRepository;
        this.complaintRepository = complaintRepository;
        this.bookingRepository = bookingRepository;
        this.authClient = authClient;
    }

    // --- Reviews ---

    @Transactional
    public Review submitReview(String userEmail, ReviewRequest req) {
        UserDto user = fetchUserOrThrow(userEmail);
        Booking booking = bookingRepository.findById(req.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + req.getBookingId()));

        if (!Objects.equals(booking.getUserId(), user.getId())) {
            throw new AccessDeniedException("You can only review your own bookings");
        }
        if (booking.getStatus() != Booking.BookingStatus.COMPLETED) {
            throw new BadRequestException("Only completed rentals can be reviewed");
        }
        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new BadRequestException("You have already reviewed this booking");
        }

        Review r = new Review();
        r.setBookingId(booking.getId());
        r.setUserId(user.getId());
        r.setUserName(user.getName());
        r.setCarId(booking.getCarId());
        r.setCarName(booking.getCarName());
        r.setGarageId(booking.getGarageId());
        r.setGarageName(booking.getGarageName());
        r.setRating(req.getRating());
        r.setComment(req.getComment().trim());
        r.setHiddenByAdmin(false);
        return reviewRepository.save(r);
    }

    public List<Review> getPublicCarReviews(Long carId) {
        return reviewRepository.findByCarIdAndHiddenByAdminFalseOrderByCreatedAtDesc(carId);
    }

    public List<Review> getMyReviews(String userEmail) {
        UserDto user = fetchUserOrThrow(userEmail);
        return reviewRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    public PageResponse<Review> getAdminReviews(Boolean hidden, String search, int page, int size) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        Page<Review> res = reviewRepository.searchAdminReviews(hidden, cleanSearch, PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size))));
        return new PageResponse<>(res.getContent(), res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    @Transactional
    public Review toggleReviewVisibility(Long id) {
        Review r = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
        r.setHiddenByAdmin(!Boolean.TRUE.equals(r.getHiddenByAdmin()));
        return reviewRepository.save(r);
    }

    @Transactional
    public void deleteReview(Long id) {
        Review r = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
        reviewRepository.delete(r);
    }

    // --- Complaints ---

    @Transactional
    public Complaint submitComplaint(String userEmail, ComplaintRequest req) {
        UserDto user = fetchUserOrThrow(userEmail);
        Booking booking = bookingRepository.findById(req.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + req.getBookingId()));

        if (!Objects.equals(booking.getUserId(), user.getId())) {
            throw new AccessDeniedException("You can only file complaints for your own bookings");
        }

        Complaint c = new Complaint();
        c.setBookingId(booking.getId());
        c.setUserId(user.getId());
        c.setUserName(user.getName());
        c.setUserEmail(user.getEmail());
        c.setGarageId(booking.getGarageId());
        c.setGarageName(booking.getGarageName());
        c.setSubject(req.getSubject().trim());
        c.setDescription(req.getDescription().trim());
        c.setStatus(Complaint.ComplaintStatus.OPEN);
        return complaintRepository.save(c);
    }

    public List<Complaint> getMyComplaints(String userEmail) {
        UserDto user = fetchUserOrThrow(userEmail);
        return complaintRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    public PageResponse<Complaint> getAdminComplaints(Complaint.ComplaintStatus status, String search, int page, int size) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        Page<Complaint> res = complaintRepository.searchAdminComplaints(status, cleanSearch, PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size))));
        return new PageResponse<>(res.getContent(), res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    @Transactional
    public Complaint resolveComplaint(Long id, String adminEmail, ResolveComplaintRequest req) {
        Complaint c = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));
        c.setStatus(req.getStatus());
        c.setAdminResponse(req.getAdminResponse().trim());
        c.setResolvedBy(adminEmail);
        return complaintRepository.save(c);
    }

    private UserDto fetchUserOrThrow(String email) {
        UserDto user;
        try {
            user = authClient.getUserByEmail(email);
        } catch (FeignException.NotFound ex) {
            throw new ResourceNotFoundException("Authenticated user account was not found");
        } catch (Exception ex) {
            throw new BadRequestException("Authentication service is temporarily unavailable. Please try again.");
        }
        if (user == null || user.getId() == null) {
            throw new ResourceNotFoundException("User not found: " + email);
        }
        return user;
    }
}
