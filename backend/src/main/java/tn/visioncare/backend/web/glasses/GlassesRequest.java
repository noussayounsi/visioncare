package tn.visioncare.backend.web.glasses;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tn.visioncare.backend.domain.GlassesType;

import java.math.BigDecimal;

public record GlassesRequest(
        @NotNull(message = "La marque est obligatoire")
        Long brandId,

        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 160, message = "Le nom ne doit pas dépasser 160 caractères")
        String name,

        @Size(max = 80, message = "La référence ne doit pas dépasser 80 caractères")
        String reference,

        String description,

        @NotNull(message = "Le prix est obligatoire")
        @DecimalMin(value = "0.0", inclusive = true, message = "Le prix doit être positif ou nul")
        @Digits(integer = 7, fraction = 3, message = "Le prix doit contenir au maximum 7 chiffres et 3 décimales")
        BigDecimal priceTnd,

        @NotNull(message = "Le type est obligatoire")
        GlassesType type,

        @Size(max = 60, message = "La forme ne doit pas dépasser 60 caractères")
        String frameShape,

        @Size(max = 60, message = "Le matériau ne doit pas dépasser 60 caractères")
        String material,

        @Size(max = 60, message = "La couleur ne doit pas dépasser 60 caractères")
        String color,

        @Size(max = 60, message = "Le style ne doit pas dépasser 60 caractères")
        String style,

        String imageUrl,

        Boolean available
) {
}
