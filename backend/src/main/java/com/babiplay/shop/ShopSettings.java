package com.babiplay.shop;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

/** Réglages de la boutique : une seule ligne en base. */
@Entity
public class ShopSettings {

    static final int ONLY_ID = 1;

    @Id
    private Integer id = ONLY_ID;
    private String currency = "FCFA";
    private String country;
    private String whatsapp;
    private String email;
    private boolean demoMode;

    protected ShopSettings() {
    }

    public ShopSettings(boolean demoMode) {
        this.demoMode = demoMode;
    }

    void update(SettingsForm form) {
        currency = form.currency().strip();
        country = blankToNull(form.country());
        whatsapp = blankToNull(form.whatsapp());
        email = blankToNull(form.email());
        demoMode = form.demoMode();
    }

    SettingsForm toForm() {
        return new SettingsForm(currency, country, whatsapp, email, demoMode);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
