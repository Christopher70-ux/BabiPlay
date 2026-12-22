package com.babiplay.catalog;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

public record GameView(
        Long id, String slug, String title, String studio, Integer releaseYear, String genre, String description,
        boolean featured, boolean published, String imageUrl, String coverTitle, String coverMotif,
        String coverColor, String coverAccent, String coverDark, List<OfferView> offers) {

    public record OfferView(Long id, Platform platform, BigDecimal price, int stock, Condition condition, int version) {
    }

    static GameView of(Game g) {
        List<OfferView> offers = g.getOffers().stream()
                .sorted(Comparator.comparing(Offer::getPlatform))
                .map(o -> new OfferView(o.getId(), o.getPlatform(), o.getPrice(), o.getStock(), o.getCondition(), o.getVersion()))
                .toList();
        return new GameView(g.getId(), g.getSlug(), g.getTitle(), g.getStudio(), g.getReleaseYear(), g.getGenre(),
                g.getDescription(), g.isFeatured(), g.isPublished(), g.getImageUrl(), g.getCoverTitle(),
                g.getCoverMotif(), g.getCoverColor(), g.getCoverAccent(), g.getCoverDark(), offers);
    }
}
