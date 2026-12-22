package com.babiplay.shop;

import com.babiplay.config.NotFoundException;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
class ShopController {

    private final ShopSettingsRepository settings;
    private final ShopServiceRepository services;

    ShopController(ShopSettingsRepository settings, ShopServiceRepository services) {
        this.settings = settings;
        this.services = services;
    }

    @GetMapping("/settings")
    SettingsForm settings() {
        return currentSettings().toForm();
    }

    @PutMapping("/admin/settings")
    SettingsForm updateSettings(@Valid @RequestBody SettingsForm form) {
        ShopSettings current = currentSettings();
        current.update(form);
        return settings.save(current).toForm();
    }

    @GetMapping("/services")
    List<ShopService> publishedServices() {
        return services.findByPublishedTrueOrderBySortOrderAscIdAsc();
    }

    @GetMapping("/admin/services")
    List<ShopService> allServices() {
        return services.findAllByOrderBySortOrderAscIdAsc();
    }

    @PostMapping("/admin/services")
    @ResponseStatus(HttpStatus.CREATED)
    ShopService createService(@Valid @RequestBody ServiceForm form) {
        return services.save(new ShopService(form));
    }

    @PutMapping("/admin/services/{id}")
    ShopService updateService(@PathVariable Long id, @Valid @RequestBody ServiceForm form) {
        ShopService service = findService(id);
        service.update(form);
        return services.save(service);
    }

    @DeleteMapping("/admin/services/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteService(@PathVariable Long id) {
        services.delete(findService(id));
    }

    private ShopSettings currentSettings() {
        return settings.findById(ShopSettings.ONLY_ID).orElseThrow();
    }

    private ShopService findService(Long id) {
        return services.findById(id).orElseThrow(() -> new NotFoundException("Ce service n'existe pas."));
    }
}
