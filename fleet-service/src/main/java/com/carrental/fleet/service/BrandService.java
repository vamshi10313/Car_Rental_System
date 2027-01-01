package com.carrental.fleet.service;

import com.carrental.fleet.dto.PageResponse;
import com.carrental.fleet.entity.Brand;
import com.carrental.fleet.exception.BadRequestException;
import com.carrental.fleet.exception.ResourceNotFoundException;
import com.carrental.fleet.repository.BrandRepository;
import com.carrental.fleet.repository.CarRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BrandService {

    private final BrandRepository brandRepository;
    private final CarRepository carRepository;

    public BrandService(BrandRepository brandRepository, CarRepository carRepository) {
        this.brandRepository = brandRepository;
        this.carRepository = carRepository;
    }

    public List<Brand> getAllBrands() {
        return brandRepository.findAll();
    }

    public PageResponse<Brand> getAdminBrands(String search, int page, int size) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        Page<Brand> res = brandRepository.searchAdminBrands(cleanSearch, PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size))));
        return new PageResponse<>(res.getContent(), res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    public Brand getBrandById(Long id) {
        return brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));
    }

    @Transactional
    public Brand createBrand(Brand brand) {
        if (brandRepository.existsByNameIgnoreCase(brand.getName().trim())) {
            throw new BadRequestException("Brand already exists: " + brand.getName());
        }
        brand.setName(brand.getName().trim());
        return brandRepository.save(brand);
    }

    @Transactional
    public Brand updateBrand(Long id, Brand updated) {
        Brand existing = getBrandById(id);
        String newName = updated.getName().trim();
        brandRepository.findByNameIgnoreCase(newName).ifPresent(other -> {
            if (!other.getId().equals(id)) {
                throw new BadRequestException("Brand already exists: " + newName);
            }
        });
        existing.setName(newName);
        existing.setLogoUrl(updated.getLogoUrl());
        existing.setCountry(updated.getCountry());
        return brandRepository.save(existing);
    }

    @Transactional
    public void deleteBrand(Long id) {
        Brand existing = getBrandById(id);
        if (carRepository.countByBrandId(id) > 0) {
            throw new BadRequestException("Cannot delete brand '" + existing.getName() + "' while vehicles reference it.");
        }
        brandRepository.delete(existing);
    }
}
