package com.babiplay.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Version;
import java.math.BigDecimal;

/** Un jeu vendu sur une plateforme, avec son prix et son stock. */
@Entity
public class Offer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "game_id")
    private Game game;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "varchar(10)")
    private Platform platform;

    @Column(nullable = false)
    private BigDecimal price;

    private int stock;

    @Enumerated(EnumType.STRING)
    @Column(name = "item_condition", columnDefinition = "varchar(10)")
    private Condition condition;

    /** Empêche deux modifications simultanées du même stock de s'écraser. */
    @Version
    private int version;

    protected Offer() {
    }

    Offer(Game game, Platform platform) {
        this.game = game;
        this.platform = platform;
    }

    void update(BigDecimal price, int stock, Condition condition) {
        this.price = price;
        this.stock = stock;
        this.condition = condition;
    }

    public void changeStock(int delta) {
        stock += delta;
    }

    public Long getId() { return id; }
    public Game getGame() { return game; }
    public Platform getPlatform() { return platform; }
    public BigDecimal getPrice() { return price; }
    public int getStock() { return stock; }
    public Condition getCondition() { return condition; }
    public int getVersion() { return version; }
}
