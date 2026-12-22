package com.babiplay.shop;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ServiceForm(
        @NotBlank(message = "Indiquez le nom du service.") @Size(max = 100) String title,
        @NotBlank(message = "Décrivez le service.") @Size(max = 1000) String description,
        @NotNull(message = "Indiquez l'ordre.") @Min(0) @Max(999) Integer sortOrder,
        @NotNull Boolean published) {
}
