package com.babiplay.catalog;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Game {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String slug;

    private String title;
    private String studio;
    private Integer releaseYear;
    private String genre;
    private String description;
    private boolean featured;
    private boolean published;

    /** Photo envoyée depuis le backoffice. Sans photo, le site dessine une jaquette avec les champs cover*. */
    private String imageUrl;
    private String coverTitle;
    private String coverMotif;
    private String coverColor;
    private String coverAccent;
    private String coverDark;

    @OneToMany(mappedBy = "game", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Offer> offers = new ArrayList<>();

    protected Game() {
    }

    Game(String slug) {
        this.slug = slug;
    }

    /** Recopie tous les champs du formulaire, sauf les offres. */
    void update(GameRequest r) {
        title = r.title().strip();
        studio = blankToNull(r.studio());
        releaseYear = r.releaseYear();
        genre = r.genre().strip();
        description = r.description().strip();
        featured = r.featured();
        published = r.published();
        imageUrl = blankToNull(r.imageUrl());
        coverTitle = blankToNull(r.coverTitle());
        coverMotif = r.coverMotif();
        coverColor = r.coverColor();
        coverAccent = r.coverAccent();
        coverDark = r.coverDark();
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }

    public Long getId() { return id; }
    public String getSlug() { return slug; }
    public String getTitle() { return title; }
    public String getStudio() { return studio; }
    public Integer getReleaseYear() { return releaseYear; }
    public String getGenre() { return genre; }
    public String getDescription() { return description; }
    public boolean isFeatured() { return featured; }
    public boolean isPublished() { return published; }
    public String getImageUrl() { return imageUrl; }
    public String getCoverTitle() { return coverTitle; }
    public String getCoverMotif() { return coverMotif; }
    public String getCoverColor() { return coverColor; }
    public String getCoverAccent() { return coverAccent; }
    public String getCoverDark() { return coverDark; }
    public List<Offer> getOffers() { return offers; }
}
