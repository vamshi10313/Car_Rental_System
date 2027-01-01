package com.carrental.fleet.service;

import com.carrental.fleet.dto.PageResponse;
import com.carrental.fleet.entity.City;
import com.carrental.fleet.exception.BadRequestException;
import com.carrental.fleet.exception.ResourceNotFoundException;
import com.carrental.fleet.repository.CityRepository;
import com.carrental.fleet.repository.GarageRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CityService {

    private final CityRepository cityRepository;
    private final GarageRepository garageRepository;

    public CityService(CityRepository cityRepository, GarageRepository garageRepository) {
        this.cityRepository = cityRepository;
        this.garageRepository = garageRepository;
    }

    public List<String> getActiveCityNames() {
        return cityRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(City::getName)
                .collect(Collectors.toList());
    }

    public PageResponse<City> getAdminCities(String search, Boolean active, int page, int size) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        Page<City> res = cityRepository.searchAdminCities(cleanSearch, active, PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size))));
        return new PageResponse<>(res.getContent(), res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    @Transactional
    public City createCity(City city) {
        String name = city.getName().trim();
        if (cityRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("City already exists: " + name);
        }
        city.setName(name);
        if (city.getState() != null) city.setState(city.getState().trim());
        city.setCountry(city.getCountry() != null && !city.getCountry().isBlank() ? city.getCountry().trim() : "India");
        if (city.getActive() == null) city.setActive(true);
        return cityRepository.save(city);
    }

    @Transactional
    public City updateCity(Long id, City updated) {
        City existing = cityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("City not found with id: " + id));
        String newName = updated.getName().trim();
        cityRepository.findByNameIgnoreCase(newName).ifPresent(other -> {
            if (!other.getId().equals(id)) {
                throw new BadRequestException("City already exists: " + newName);
            }
        });
        String oldName = existing.getName();
        existing.setName(newName);
        existing.setState(updated.getState() != null ? updated.getState().trim() : null);
        existing.setCountry(updated.getCountry() != null && !updated.getCountry().isBlank() ? updated.getCountry().trim() : existing.getCountry());
        if (updated.getActive() != null) existing.setActive(updated.getActive());
        City saved = cityRepository.save(existing);
        if (!oldName.equalsIgnoreCase(newName)) {
            garageRepository.renameCityOnGarages(oldName, newName);
        }
        return saved;
    }

    @Transactional
    public City toggleCityActive(Long id) {
        City existing = cityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("City not found with id: " + id));
        existing.setActive(!Boolean.TRUE.equals(existing.getActive()));
        return cityRepository.save(existing);
    }

    @Transactional
    public void deleteCity(Long id) {
        City existing = cityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("City not found with id: " + id));
        if (garageRepository.countByCityIgnoreCase(existing.getName()) > 0) {
            throw new BadRequestException("Cannot delete city '" + existing.getName() + "' because garages are registered in it. Deactivate it instead.");
        }
        cityRepository.delete(existing);
    }
}
