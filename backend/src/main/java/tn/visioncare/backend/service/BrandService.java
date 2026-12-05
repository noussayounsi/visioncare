package tn.visioncare.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.visioncare.backend.domain.Brand;
import tn.visioncare.backend.repository.BrandRepository;
import tn.visioncare.backend.web.brand.BrandNotFoundException;
import tn.visioncare.backend.web.brand.BrandRequest;
import tn.visioncare.backend.web.brand.DuplicateBrandNameException;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class BrandService {

    private final BrandRepository brandRepository;

    public BrandService(BrandRepository brandRepository) {
        this.brandRepository = brandRepository;
    }

    public List<Brand> findAll() {
        return brandRepository.findAll();
    }

    public Brand findById(Long id) {
        return brandRepository.findById(id)
                .orElseThrow(() -> new BrandNotFoundException(id));
    }

    @Transactional
    public Brand create(BrandRequest request) {
        String normalizedName = normalizeName(request.name());
        if (brandRepository.existsByNameIgnoreCase(normalizedName)) {
            throw new DuplicateBrandNameException(normalizedName);
        }

        Brand brand = new Brand(normalizedName, normalizeOptional(request.country()), request.description());
        return brandRepository.save(brand);
    }

    @Transactional
    public Brand update(Long id, BrandRequest request) {
        Brand brand = findById(id);
        String normalizedName = normalizeName(request.name());
        if (brandRepository.existsByNameIgnoreCaseAndIdNot(normalizedName, id)) {
            throw new DuplicateBrandNameException(normalizedName);
        }

        brand.setName(normalizedName);
        brand.setCountry(normalizeOptional(request.country()));
        brand.setDescription(request.description());
        return brand;
    }

    @Transactional
    public void delete(Long id) {
        Brand brand = findById(id);
        brandRepository.delete(brand);
        // Flush now so the foreign key (glasses.brand_id ON DELETE RESTRICT) fails here and becomes a 409, not a 500 at commit.
        brandRepository.flush();
    }

    private String normalizeName(String name) {
        return name.trim();
    }

    private String normalizeOptional(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
