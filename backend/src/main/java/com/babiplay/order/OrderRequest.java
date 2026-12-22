package com.babiplay.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Aucun prix ici : il est toujours relu en base. */
public record OrderRequest(
        @NotBlank(message = "Indiquez votre nom.") @Size(max = 100) String customerName,
        @NotNull(message = "Indiquez votre téléphone.") @Size(max = 30)
        @Pattern(regexp = "[+(]?\\d(?:[ .()/-]*\\d){7,14}\\s*",
                message = "Indiquez un numéro d'au moins 8 chiffres.") String phone,
        @NotBlank(message = "Indiquez votre ville.") @Size(max = 120) String city,
        @Size(max = 500, message = "La remarque est limitée à 500 caractères.") String note,
        @NotEmpty(message = "Le panier est vide.") @Size(max = 50) List<@Valid @NotNull Line> lines) {

    public record Line(@NotNull Long offerId, @NotNull @Min(1) @Max(100) Integer quantity) {
    }
}
