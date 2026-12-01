package tn.visioncare.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.visioncare.backend.domain.Brand;
import tn.visioncare.backend.domain.Glasses;
import tn.visioncare.backend.repository.BrandRepository;
import tn.visioncare.backend.repository.GlassesRepository;
import tn.visioncare.backend.web.brand.BrandNotFoundException;
import tn.visioncare.backend.web.glasses.DuplicateGlassesReferenceException;
import tn.visioncare.backend.web.glasses.GlassesNotFoundException;
import tn.visioncare.backend.web.glasses.GlassesRequest;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class GlassesService {

    private final GlassesRepository glassesRepository;
    private final BrandRepository brandRepository;

    public GlassesService(GlassesRepository glassesRepository, BrandRepository brandRepository) {
        this.glassesRepository = glassesRepository;
        this.brandRepository = brandRepository;
    }

    public List<Glasses> findAll() {
        return glassesRepository.findAll();
    }

    public Glasses findById(Long id) {
        return glassesRepository.findById(id)
                .orElseThrow(() -> new GlassesNotFoundException(id));
    }

    @Transactional
    public Glasses create(GlassesRequest request) {
        String reference = normalizeOptional(request.reference());
        checkDuplicateReference(reference, null);
        Brand brand = findBrand(request.brandId());
        return glassesRepository.save(toEntity(request, brand, reference));
    }

    @Transactional
    public Glasses update(Long id, GlassesRequest request) {
        Glasses glasses = findById(id);
        String reference = normalizeOptional(request.reference());
        checkDuplicateReference(reference, id);
        glasses.setBrand(findBrand(request.brandId()));
        glasses.setName(request.name().trim());
        glasses.setReference(reference);
        glasses.setDescription(request.description());
        glasses.setPriceTnd(request.priceTnd());
        glasses.setType(request.type());
        glasses.setFrameShape(normalizeOptional(request.frameShape()));
        glasses.setMaterial(normalizeOptional(request.material()));
        glasses.setColor(normalizeOptional(request.color()));
        glasses.setStyle(normalizeOptional(request.style()));
        glasses.setImageUrl(normalizeOptional(request.imageUrl()));
        glasses.setAvailable(request.available() == null || request.available());
        return glassesRepository.save(glasses);
    }

    @Transactional
    public void delete(Long id) {
        Glasses glasses = findById(id);
        glassesRepository.delete(glasses);
    }

    private Glasses toEntity(GlassesRequest request, Brand brand, String reference) {
        return new Glasses(
                brand,
                request.name().trim(),
                reference,
                request.description(),
                request.priceTnd(),
                request.type(),
                normalizeOptional(request.frameShape()),
                normalizeOptional(request.material()),
                normalizeOptional(request.color()),
                normalizeOptional(request.style()),
                normalizeOptional(request.imageUrl()),
                request.available() == null || request.available());
    }

    private Brand findBrand(Long id) {
        return brandRepository.findById(id)
                .orElseThrow(() -> new BrandNotFoundException(id));
    }

    private void checkDuplicateReference(String reference, Long id) {
        if (reference != null && (id == null
                ? glassesRepository.existsByReferenceIgnoreCase(reference)
                : glassesRepository.existsByReferenceIgnoreCaseAndIdNot(reference, id))) {
            throw new DuplicateGlassesReferenceException(reference);
        }
    }

    private String normalizeOptional(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
