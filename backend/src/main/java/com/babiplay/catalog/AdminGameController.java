package com.babiplay.catalog;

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
@RequestMapping("/api/admin/games")
class AdminGameController {

    private final CatalogService catalog;

    AdminGameController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping
    List<GameView> list() {
        return catalog.all();
    }

    @GetMapping("/{id}")
    GameView get(@PathVariable Long id) {
        return catalog.byId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    GameView create(@Valid @RequestBody GameRequest request) {
        return catalog.create(request);
    }

    @PutMapping("/{id}")
    GameView update(@PathVariable Long id, @Valid @RequestBody GameRequest request) {
        return catalog.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        catalog.delete(id);
    }
}
