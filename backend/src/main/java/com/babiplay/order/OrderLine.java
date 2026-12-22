package com.babiplay.order;

import com.babiplay.catalog.Offer;
import com.babiplay.catalog.Platform;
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
import java.math.BigDecimal;

@Entity
public class OrderLine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id")
    private CustomerOrder order;

    /** Nul quand l'offre a été supprimée depuis la commande. */
    private Long offerId;
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "varchar(10)")
    private Platform platform;
    private BigDecimal unitPrice;
    private int quantity;

    protected OrderLine() {
    }

    OrderLine(CustomerOrder order, Offer offer, int quantity) {
        this.order = order;
        this.offerId = offer.getId();
        this.title = offer.getGame().getTitle();
        this.platform = offer.getPlatform();
        this.unitPrice = offer.getPrice();
        this.quantity = quantity;
    }

    BigDecimal total() {
        return unitPrice.multiply(BigDecimal.valueOf(quantity));
    }

    public Long getOfferId() { return offerId; }
    public String getTitle() { return title; }
    public Platform getPlatform() { return platform; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public int getQuantity() { return quantity; }
}
