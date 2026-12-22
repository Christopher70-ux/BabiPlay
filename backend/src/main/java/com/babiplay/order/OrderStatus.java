package com.babiplay.order;

/** Le stock est retiré au passage à CONFIRMED, et rendu si la commande est annulée ensuite. */
public enum OrderStatus {
    NEW, CONFIRMED, DELIVERED, CANCELLED;

    boolean canBecome(OrderStatus next) {
        return switch (this) {
            case NEW -> next == CONFIRMED || next == CANCELLED;
            case CONFIRMED -> next == DELIVERED || next == CANCELLED;
            case DELIVERED, CANCELLED -> false;
        };
    }
}
