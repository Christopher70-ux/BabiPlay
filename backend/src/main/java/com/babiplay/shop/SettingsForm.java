package com.babiplay.shop;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SettingsForm(
        @NotBlank(message = "Indiquez la devise.") @Size(max = 10) String currency,
        @Size(max = 60) String country,
        @Pattern(regexp = "|\\d{8,15}",
                message = "Numéro international, chiffres seulement, avec l'indicatif du pays.") String whatsapp,
        @Email(message = "Adresse e-mail invalide.") @Size(max = 120) String email,
        @NotNull Boolean demoMode) {
}
