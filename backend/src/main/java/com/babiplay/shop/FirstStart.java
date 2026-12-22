package com.babiplay.shop;

import com.babiplay.catalog.CatalogService;
import com.babiplay.catalog.GameRequest;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

/** Prépare une base neuve. Dès que les réglages existent, cette classe ne touche plus à rien. */
@Component
class FirstStart implements ApplicationRunner {

    record DemoData(List<GameRequest> games, List<ServiceForm> services) {
    }

    private final ShopSettingsRepository settings;
    private final ShopServiceRepository services;
    private final CatalogService catalog;
    private final JsonMapper json;
    private final boolean demoData;
    private final Resource demoFile;

    FirstStart(ShopSettingsRepository settings, ShopServiceRepository services, CatalogService catalog, JsonMapper json,
               @Value("${babiplay.demo-data}") boolean demoData,
               @Value("classpath:demo/demo-data.json") Resource demoFile) {
        this.settings = settings;
        this.services = services;
        this.catalog = catalog;
        this.json = json;
        this.demoData = demoData;
        this.demoFile = demoFile;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws IOException {
        if (settings.existsById(ShopSettings.ONLY_ID)) {
            return;
        }
        settings.save(new ShopSettings(demoData));
        if (demoData) {
            try (InputStream in = demoFile.getInputStream()) {
                DemoData data = json.readValue(in, DemoData.class);
                data.games().forEach(catalog::create);
                data.services().forEach(form -> services.save(new ShopService(form)));
            }
        }
    }
}
