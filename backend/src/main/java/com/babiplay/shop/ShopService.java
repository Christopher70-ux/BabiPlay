package com.babiplay.shop;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/** Un service proposé par la boutique, affiché sur la page Services. */
@Entity
public class ShopService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    private String description;
    private int sortOrder;
    private boolean published;

    protected ShopService() {
    }

    ShopService(ServiceForm form) {
        update(form);
    }

    final void update(ServiceForm form) {
        title = form.title().strip();
        description = form.description().strip();
        sortOrder = form.sortOrder();
        published = form.published();
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public int getSortOrder() { return sortOrder; }
    public boolean isPublished() { return published; }
}
