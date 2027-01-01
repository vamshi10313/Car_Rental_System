package com.carrental.booking.controller;

import com.carrental.booking.dto.ApiResponse;
import com.carrental.booking.entity.Review;
import com.carrental.booking.service.SupportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public/reviews")
public class PublicReviewController {

    private final SupportService supportService;

    public PublicReviewController(SupportService supportService) {
        this.supportService = supportService;
    }

    @GetMapping("/car/{carId}")
    public ResponseEntity<ApiResponse<List<Review>>> getCarReviews(@PathVariable("carId") Long carId) {
        return ResponseEntity.ok(ApiResponse.success(supportService.getPublicCarReviews(carId)));
    }
}
