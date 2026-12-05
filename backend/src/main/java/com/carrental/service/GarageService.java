package com.carrental.service;

import com.carrental.dto.GarageDto;
import com.carrental.dto.GarageRequest;
import com.carrental.entity.Garage;
import com.carrental.entity.User;
import com.carrental.exception.BadRequestException;
import com.carrental.exception.ResourceNotFoundException;
import com.carrental.repository.CarRepository;
import com.carrental.repository.GarageRepository;
import com.carrental.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class GarageService {

    private final GarageRepository garageRepository;
    private final UserRepository userRepository;
    private final CarRepository carRepository;

    public GarageService(GarageRepository garageRepository,
                         UserRepository userRepository,
                         CarRepository carRepository) {
        this.garageRepository = garageRepository;
        this.userRepository = userRepository;
        this.carRepository = carRepository;
    }

    public List<GarageDto> getAllApprovedGarages(String city, String search) {
        List<Garage> garages;
        if (search != null && !search.trim().isEmpty()) {
            garages = garageRepository.searchApprovedGarages(search.trim());
        } else if (city != null && !city.trim().isEmpty() && !city.equalsIgnoreCase("all")) {
            garages = garageRepository.findByCityIgnoreCaseAndStatus(city.trim(), Garage.GarageStatus.APPROVED);
        } else {
            garages = garageRepository.findByStatus(Garage.GarageStatus.APPROVED);
        }

        return garages.stream().map(g -> {
            int carCount = carRepository.findByGarageId(g.getId()).size();
            return GarageDto.fromEntity(g, carCount);
        }).collect(Collectors.toList());
    }

    public GarageDto getGarageById(Long id) {
        Garage garage = garageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Garage not found with id: " + id));
        if (garage.getStatus() != Garage.GarageStatus.APPROVED) {
            throw new ResourceNotFoundException("Garage not found or not currently active.");
        }
        int carCount = carRepository.findByGarageId(garage.getId()).size();
        return GarageDto.fromEntity(garage, carCount);
    }

    public List<String> getCitiesWithApprovedGarages() {
        return garageRepository.findDistinctCitiesWithApprovedGarages();
    }

    public List<GarageDto> getAllGaragesForAdmin(Garage.GarageStatus status) {
        List<Garage> garages;
        if (status != null) {
            garages = garageRepository.findByStatus(status);
        } else {
            garages = garageRepository.findAll();
        }
        return garages.stream().map(g -> {
            int carCount = carRepository.findByGarageId(g.getId()).size();
            return GarageDto.fromEntity(g, carCount);
        }).collect(Collectors.toList());
    }

    @Transactional
    public GarageDto updateGarageStatus(Long id, Garage.GarageStatus status) {
        Garage garage = garageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Garage not found with id: " + id));
        garage.setStatus(status);
        Garage saved = garageRepository.save(garage);
        int carCount = carRepository.findByGarageId(saved.getId()).size();
        return GarageDto.fromEntity(saved, carCount);
    }

    public GarageDto getGarageByOwnerEmail(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + ownerEmail));
        Garage garage = garageRepository.findFirstByOwnerId(owner.getId())
                .orElse(null);
        if (garage == null) return null;
        int carCount = carRepository.findByGarageId(garage.getId()).size();
        return GarageDto.fromEntity(garage, carCount);
    }

    @Transactional
    public GarageDto createOrUpdateOwnerGarage(String ownerEmail, GarageRequest request) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found: " + ownerEmail));

        Garage garage = garageRepository.findFirstByOwnerId(owner.getId())
                .orElseGet(() -> {
                    Garage g = new Garage();
                    g.setOwner(owner);
                    g.setStatus(Garage.GarageStatus.PENDING); // New garage registrations start as PENDING
                    return g;
                });

        if (garage.getStatus() == Garage.GarageStatus.SUSPENDED) {
            throw new BadRequestException("Your garage is currently suspended by platform administration and cannot be modified.");
        }

        garage.setName(request.getName());
        garage.setDescription(request.getDescription());
        garage.setAddress(request.getAddress());
        garage.setCity(request.getCity());
        garage.setState(request.getState());
        garage.setPincode(request.getPincode());
        garage.setLatitude(request.getLatitude());
        garage.setLongitude(request.getLongitude());
        garage.setPhone(request.getPhone() != null ? request.getPhone() : owner.getPhone());
        garage.setEmail(request.getEmail() != null ? request.getEmail() : owner.getEmail());
        if (request.getImageUrl() != null && !request.getImageUrl().trim().isEmpty()) {
            garage.setImageUrl(request.getImageUrl());
        } else if (garage.getImageUrl() == null) {
            garage.setImageUrl("https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=80");
        }

        Garage saved = garageRepository.save(garage);
        int carCount = carRepository.findByGarageId(saved.getId()).size();
        return GarageDto.fromEntity(saved, carCount);
    }
}
