package com.babiplay.catalog;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/games")
class GameController {

    private final CatalogService catalog;

    GameController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping
    List<GameView> list(@RequestParam(required = false) Platform platform) {
        return catalog.published(platform);
    }

    @GetMapping("/{slug}")
    GameView get(@PathVariable String slug) {
        return catalog.publishedBySlug(slug);
    }
}
