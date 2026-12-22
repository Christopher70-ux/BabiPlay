package com.babiplay.order;

import com.babiplay.catalog.Platform;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderView(
        Long id, String reference, Instant createdAt, OrderStatus status, String customerName, String phone,
        String city, String note, BigDecimal total, List<Line> lines) {

    public record Line(String title, Platform platform, BigDecimal unitPrice, int quantity) {
    }

    static OrderView of(CustomerOrder o) {
        return new OrderView(o.getId(), o.getReference(), o.getCreatedAt(), o.getStatus(), o.getCustomerName(),
                o.getPhone(), o.getCity(), o.getNote(), o.getTotal(),
                o.getLines().stream()
                        .map(l -> new Line(l.getTitle(), l.getPlatform(), l.getUnitPrice(), l.getQuantity()))
                        .toList());
    }
}
