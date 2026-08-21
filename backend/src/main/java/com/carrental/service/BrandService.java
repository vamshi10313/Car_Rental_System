package com.carrental.service;

import com.carrental.entity.Brand;
import com.carrental.exception.BadRequestException;
import com.carrental.exception.ResourceNotFoundException;
import com.carrental.repository.BrandRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BrandService {

    private final BrandRepository brandRepository;

    public BrandService(BrandRepository brandRepository) {
        this.brandRepository = brandRepository;
    }

    public List<Brand> getAllBrands() {
        return brandRepository.findAll();
    }

    public Brand getBrandById(Long id) {
        return brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));
    }

    @Transactional
    public Brand createBrand(Brand brand) {
        if (brandRepository.existsByNameIgnoreCase(brand.getName())) {
            throw new BadRequestException("Brand with name '" + brand.getName() + "' already exists");
        }
        return brandRepository.save(brand);
    }

    @Transactional
    public Brand updateBrand(Long id, Brand brandDetails) {
        Brand brand = getBrandById(id);
        if (!brand.getName().equalsIgnoreCase(brandDetails.getName()) &&
                brandRepository.existsByNameIgnoreCase(brandDetails.getName())) {
            throw new BadRequestException("Brand with name '" + brandDetails.getName() + "' already exists");
        }
        brand.setName(brandDetails.getName());
        brand.setLogoUrl(brandDetails.getLogoUrl());
        brand.setCountry(brandDetails.getCountry());
        return brandRepository.save(brand);
    }

    @Transactional
    public void deleteBrand(Long id) {
        Brand brand = getBrandById(id);
        brandRepository.delete(brand);
    }
}
