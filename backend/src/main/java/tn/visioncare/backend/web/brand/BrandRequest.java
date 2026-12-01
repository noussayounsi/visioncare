package tn.visioncare.backend.web.brand;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BrandRequest(
        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 120, message = "Le nom ne doit pas dépasser 120 caractères")
        String name,

        @Size(max = 80, message = "Le pays ne doit pas dépasser 80 caractères")
        String country,

        String description
) {
}
