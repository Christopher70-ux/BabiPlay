package com.babiplay.catalog;

import com.babiplay.config.ConflictException;
import com.babiplay.config.InvalidRequestException;
import com.babiplay.config.NotFoundException;
import java.text.Normalizer;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CatalogService {

    private final GameRepository games;

    CatalogService(GameRepository games) {
        this.games = games;
    }

    /** Jeux visibles sur le site, limités à une plateforme si elle est donnée. */
    public List<GameView> published(Platform platform) {
        return games.findByPublishedTrueOrderByTitleAsc().stream()
                .filter(g -> platform == null || g.getOffers().stream().anyMatch(o -> o.getPlatform() == platform))
                .map(GameView::of)
                .toList();
    }

    public GameView publishedBySlug(String slug) {
        return games.findBySlugAndPublishedTrue(slug).map(GameView::of).orElseThrow(CatalogService::unknownGame);
    }

    public List<GameView> all() {
        return games.findAllByOrderByTitleAsc().stream().map(GameView::of).toList();
    }

    public GameView byId(Long id) {
        return GameView.of(find(id));
    }

    @Transactional
    public GameView create(GameRequest request) {
        Game game = new Game(freeSlug(request.title()));
        apply(game, request);
        return GameView.of(games.saveAndFlush(game));
    }

    @Transactional
    public GameView update(Long id, GameRequest request) {
        Game game = find(id);
        apply(game, request);
        return GameView.of(games.saveAndFlush(game));
    }

    @Transactional
    public void delete(Long id) {
        games.delete(find(id));
    }

    private Game find(Long id) {
        return games.findById(id).orElseThrow(CatalogService::unknownGame);
    }

    private static NotFoundException unknownGame() {
        return new NotFoundException("Ce jeu n'existe pas ou n'est plus en vente.");
    }

    private void apply(Game game, GameRequest request) {
        game.update(request);

        Set<Platform> wanted = EnumSet.noneOf(Platform.class);
        for (GameRequest.OfferRequest o : request.offers()) {
            if (!wanted.add(o.platform())) {
                throw new InvalidRequestException("Une plateforme ne peut apparaître qu'une fois par jeu.");
            }
        }
        game.getOffers().removeIf(o -> !wanted.contains(o.getPlatform()));

        for (GameRequest.OfferRequest r : request.offers()) {
            Offer offer = game.getOffers().stream().filter(o -> o.getPlatform() == r.platform()).findFirst().orElse(null);
            if (offer == null) {
                offer = new Offer(game, r.platform());
                game.getOffers().add(offer);
            } else if (r.version() == null || r.version() != offer.getVersion()) {
                // Une commande a pu être confirmée pendant que le formulaire était ouvert.
                throw new ConflictException("Le stock ou le prix a changé entre-temps. Rechargez la fiche du jeu.");
            }
            offer.update(r.price(), r.stock(), r.condition());
        }
    }

    private String freeSlug(String title) {
        String base = Normalizer.normalize(title, Normalizer.Form.NFD).replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        if (base.isEmpty()) {
            base = "jeu";
        }
        String slug = base;
        for (int i = 2; games.existsBySlug(slug); i++) {
            slug = base + "-" + i;
        }
        return slug;
    }
}
