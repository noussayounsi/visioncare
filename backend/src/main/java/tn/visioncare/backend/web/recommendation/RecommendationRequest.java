package tn.visioncare.backend.web.recommendation;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import tn.visioncare.backend.domain.GlassesType;

import java.math.BigDecimal;
import java.util.List;

public record RecommendationRequest(
        @DecimalMin(value = "0.000", message = "Le budget doit être positif ou nul")
        @DecimalMax(value = "5000.000", message = "Le budget ne peut pas dépasser 5000 TND")
        BigDecimal budgetTnd,
        GlassesType type,
        List<String> shapes,
        List<String> colors,
        List<String> materials,
        List<String> brands,
        List<String> styles
) {}
