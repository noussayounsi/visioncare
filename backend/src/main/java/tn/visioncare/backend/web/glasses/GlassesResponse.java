package tn.visioncare.backend.web.glasses;

import tn.visioncare.backend.domain.Glasses;
import tn.visioncare.backend.domain.GlassesType;

import java.math.BigDecimal;
import java.time.Instant;

public record GlassesResponse(
        Long id,
        Long brandId,
        String brandName,
        String name,
        String reference,
        String description,
        BigDecimal priceTnd,
        GlassesType type,
        String frameShape,
        String material,
        String color,
        String style,
        String imageUrl,
        boolean available,
        Instant createdAt,
        Instant updatedAt
) {
    public static GlassesResponse from(Glasses glasses) {
        return new GlassesResponse(
                glasses.getId(),
                glasses.getBrand().getId(),
                glasses.getBrand().getName(),
                glasses.getName(),
                glasses.getReference(),
                glasses.getDescription(),
                glasses.getPriceTnd(),
                glasses.getType(),
                glasses.getFrameShape(),
                glasses.getMaterial(),
                glasses.getColor(),
                glasses.getStyle(),
                glasses.getImageUrl(),
                glasses.isAvailable(),
                glasses.getCreatedAt(),
                glasses.getUpdatedAt());
    }
}
