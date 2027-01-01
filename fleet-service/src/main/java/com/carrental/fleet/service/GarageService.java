package com.carrental.fleet.service;

import com.carrental.fleet.client.AuthClient;
import com.carrental.fleet.client.BookingClient;
import com.carrental.fleet.dto.GarageDto;
import com.carrental.fleet.dto.GarageRequest;
import com.carrental.fleet.dto.PageResponse;
import com.carrental.fleet.dto.PublicGarageDto;
import com.carrental.fleet.dto.UserDto;
import com.carrental.fleet.entity.City;
import com.carrental.fleet.entity.Garage;
import com.carrental.fleet.exception.BadRequestException;
import com.carrental.fleet.exception.ResourceNotFoundException;
import com.carrental.fleet.repository.CarRepository;
import com.carrental.fleet.repository.CityRepository;
import com.carrental.fleet.repository.GarageRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class GarageService {

    private static final Logger log = LoggerFactory.getLogger(GarageService.class);

    private final GarageRepository garageRepository;
    private final CarRepository carRepository;
    private final CityRepository cityRepository;
    private final AuthClient authClient;
    private final BookingClient bookingClient;

    public GarageService(GarageRepository garageRepository,
                         CarRepository carRepository,
                         CityRepository cityRepository,
                         AuthClient authClient,
                         BookingClient bookingClient) {
        this.garageRepository = garageRepository;
        this.carRepository = carRepository;
        this.cityRepository = cityRepository;
        this.authClient = authClient;
        this.bookingClient = bookingClient;
    }

    public List<PublicGarageDto> getAllApprovedGarages(String city, String search) {
        Map<Long, Integer> countsByGarage = loadCarCountsByGarage();
        return garageRepository.findByStatusOrderByCreatedAtDesc(Garage.GarageStatus.APPROVED).stream()
                .filter(g -> !Boolean.TRUE.equals(g.getOwnerBlocked()))
                .filter(g -> !hasText(city) || city.equalsIgnoreCase("All Cities") || city.trim().equalsIgnoreCase(g.getCity()))
                .filter(g -> !hasText(search)
                        || (g.getName() != null && g.getName().toLowerCase().contains(search.toLowerCase()))
                        || (g.getCity() != null && g.getCity().toLowerCase().contains(search.toLowerCase())))
                .map(g -> PublicGarageDto.fromEntity(g, countsByGarage.getOrDefault(g.getId(), 0)))
                .collect(Collectors.toList());
    }

    public List<String> getAvailableCities() {
        List<String> managed = cityRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(City::getName)
                .collect(Collectors.toList());
        if (!managed.isEmpty()) {
            return managed;
        }
        return garageRepository.findByStatusOrderByCreatedAtDesc(Garage.GarageStatus.APPROVED).stream()
                .filter(g -> !Boolean.TRUE.equals(g.getOwnerBlocked()))
                .map(Garage::getCity)
                .filter(this::hasText)
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    public PublicGarageDto getPublicGarageById(Long id) {
        Garage g = garageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Garage not found with id: " + id));
        if (g.getStatus() != Garage.GarageStatus.APPROVED || Boolean.TRUE.equals(g.getOwnerBlocked())) {
            throw new ResourceNotFoundException("Garage is currently unavailable");
        }
        return PublicGarageDto.fromEntity(g, (int) carRepository.countByGarageId(g.getId()));
    }

    public GarageDto getGarageByIdInternal(Long id) {
        Garage g = garageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Garage not found with id: " + id));
        return toDto(g);
    }

    public GarageDto getOwnerGarage(Long ownerId) {
        return garageRepository.findFirstByOwnerIdOrderByIdAsc(ownerId)
                .map(this::toDto)
                .orElse(null);
    }

    @Transactional
    public GarageDto registerOrUpdateOwnerGarage(Long ownerId, String ownerEmail, GarageRequest request) {
        String lookupCity = request.getCity().trim();
        City matchedCity = cityRepository.findByNameIgnoreCase(lookupCity)
                .filter(c -> Boolean.TRUE.equals(c.getActive()))
                .orElseThrow(() -> new BadRequestException("City '" + lookupCity + "' is not currently active on DriveElite."));
        String requestedCity = matchedCity.getName();

        Garage garage = garageRepository.findFirstByOwnerIdOrderByIdAsc(ownerId).orElse(null);
        if (garage != null) {
            if (Boolean.TRUE.equals(garage.getOwnerBlocked())) {
                throw new BadRequestException("Your account is blocked from modifying garage details");
            }
            if (garage.getStatus() == Garage.GarageStatus.SUSPENDED) {
                throw new BadRequestException("Suspended garages cannot modify profile details until re-activated by an administrator");
            }
        }
        if (garage == null) {
            garage = new Garage();
            garage.setOwnerId(ownerId);
            garage.setOwnerEmail(ownerEmail);
            garage.setStatus(Garage.GarageStatus.PENDING);
            garage.setOwnerBlocked(false);
            try {
                UserDto owner = authClient.getUserByEmail(ownerEmail);
                if (owner != null) {
                    garage.setOwnerName(owner.getName());
                }
            } catch (Exception ignored) {
                garage.setOwnerName(ownerEmail);
            }
        } else if (garage.getStatus() == Garage.GarageStatus.REJECTED) {
            // Re-submitting profile after rejection returns garage to PENDING review queue
            garage.setStatus(Garage.GarageStatus.PENDING);
            garage.setStatusReason(null);
        }

        garage.setName(request.getName().trim());
        garage.setDescription(request.getDescription());
        garage.setAddress(request.getAddress().trim());
        garage.setCity(requestedCity);
        garage.setState(request.getState());
        garage.setPincode(request.getPincode());
        garage.setLatitude(request.getLatitude());
        garage.setLongitude(request.getLongitude());
        garage.setPhone(request.getPhone());
        garage.setEmail(request.getEmail());
        garage.setImageUrl(request.getImageUrl());

        return toDto(garageRepository.save(garage));
    }

    public PageResponse<GarageDto> getAdminGarages(Garage.GarageStatus status, String city, String search, int page, int size) {
        String cleanCity = (!hasText(city) || city.equalsIgnoreCase("All Cities")) ? null : city.trim();
        String cleanSearch = !hasText(search) ? null : search.trim();
        Page<Garage> res = garageRepository.searchAdminGarages(
                status, cleanCity, cleanSearch, PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size))));
        Map<Long, Integer> countsByGarage = loadCarCountsByGarage();
        List<GarageDto> dtos = res.getContent().stream()
                .map(g -> GarageDto.fromEntity(g, countsByGarage.getOrDefault(g.getId(), 0)))
                .collect(Collectors.toList());
        return new PageResponse<>(dtos, res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    @Transactional
    public GarageDto updateGarageStatus(Long id, Garage.GarageStatus status, String reason) {
        if (status == null) {
            throw new BadRequestException("Garage status is required");
        }
        if ((status == Garage.GarageStatus.REJECTED || status == Garage.GarageStatus.SUSPENDED) && !hasText(reason)) {
            throw new BadRequestException("A reason is required when rejecting or suspending a garage");
        }
        Garage garage = garageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Garage not found with id: " + id));
        garage.setStatus(status);
        garage.setStatusReason(status == Garage.GarageStatus.APPROVED
                ? (hasText(reason) ? reason.trim() : null)
                : (hasText(reason) ? reason.trim() : null));
        Garage saved = garageRepository.save(garage);

        if (status == Garage.GarageStatus.REJECTED || status == Garage.GarageStatus.SUSPENDED) {
            cancelBookingsForGarageSafely(saved.getId(), "Garage " + status.name().toLowerCase() + ": " + reason.trim());
        }
        return toDto(saved);
    }

    @Transactional
    public void setOwnerBlocked(Long ownerId, boolean blocked) {
        List<Garage> garages = garageRepository.findByOwnerIdOrderByIdAsc(ownerId);
        for (Garage garage : garages) {
            garage.setOwnerBlocked(blocked);
            garageRepository.save(garage);
            if (blocked) {
                cancelBookingsForGarageSafely(garage.getId(), "Garage owner account blocked by administration");
            }
        }
    }

    private void cancelBookingsForGarageSafely(Long garageId, String reason) {
        try {
            bookingClient.cancelBookingsByGarage(garageId, reason);
        } catch (Exception ex) {
            log.warn("Could not cancel bookings in booking-service for garage {}: {}", garageId, ex.getMessage());
        }
    }

    private Map<Long, Integer> loadCarCountsByGarage() {
        return carRepository.countCarsGroupedByGarage().stream()
                .collect(Collectors.toMap(
                        row -> ((Number) row[0]).longValue(),
                        row -> ((Number) row[1]).intValue()
                ));
    }

    private GarageDto toDto(Garage g) {
        return GarageDto.fromEntity(g, (int) carRepository.countByGarageId(g.getId()));
    }

    private boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }
}
