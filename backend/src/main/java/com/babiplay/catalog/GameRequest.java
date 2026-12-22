package com.babiplay.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public record GameRequest(
        @NotBlank(message = "Indiquez le titre.") @Size(max = 140) String title,
        @Size(max = 100) String studio,
        @Min(1970) @Max(2100) Integer releaseYear,
        @NotBlank(message = "Indiquez le genre.") @Size(max = 60) String genre,
        @NotBlank(message = "Écrivez une description.") @Size(max = 2000) String description,
        @NotNull Boolean featured,
        @NotNull Boolean published,
        @Pattern(regexp = "|/api/images/[0-9a-f-]{36}\\.(jpg|png|webp)", message = "Image invalide.") String imageUrl,
        @Size(max = 40) String coverTitle,
        @NotNull @Pattern(regexp = "[a-z]{1,20}") String coverMotif,
        @NotNull @Pattern(regexp = COLOR) String coverColor,
        @NotNull @Pattern(regexp = COLOR) String coverAccent,
        @NotNull @Pattern(regexp = COLOR) String coverDark,
        @NotEmpty(message = "Choisissez au moins une plateforme.") List<@Valid @NotNull OfferRequest> offers) {

    private static final String COLOR = "#[0-9a-fA-F]{6}";

    /** version : celle reçue à la lecture, absente pour une nouvelle offre. */
    public record OfferRequest(
            @NotNull Platform platform,
            @NotNull(message = "Indiquez le prix.")
            @DecimalMin(value = "0", message = "Le prix ne peut pas être négatif.")
            @Digits(integer = 10, fraction = 2, message = "Prix invalide.") BigDecimal price,
            @NotNull(message = "Indiquez le stock.")
            @Min(value = 0, message = "Le stock ne peut pas être négatif.") @Max(100000) Integer stock,
            Condition condition,
            Integer version) {
    }
}
