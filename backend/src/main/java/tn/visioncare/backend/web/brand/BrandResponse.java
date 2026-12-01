package tn.visioncare.backend.web.brand;

import tn.visioncare.backend.domain.Brand;

import java.time.Instant;

public record BrandResponse(
        Long id,
        String name,
        String country,
        String description,
        Instant createdAt
) {

    public static BrandResponse from(Brand brand) {
        return new BrandResponse(
                brand.getId(),
                brand.getName(),
                brand.getCountry(),
                brand.getDescription(),
                brand.getCreatedAt()
        );
    }
}
