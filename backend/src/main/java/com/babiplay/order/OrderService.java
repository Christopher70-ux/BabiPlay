package com.babiplay.order;

import com.babiplay.catalog.Offer;
import com.babiplay.catalog.OfferRepository;
import com.babiplay.config.ConflictException;
import com.babiplay.config.NotFoundException;
import java.security.SecureRandom;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class OrderService {

    /** Sans 0, O, 1, I ni L, faciles à confondre au téléphone. */
    private static final String REFERENCE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    private static final int PAGE_SIZE = 20;

    public record OrderPage(List<OrderView> items, int page, int totalPages, long totalItems) {
    }

    private final OrderRepository orders;
    private final OfferRepository offers;
    private final SecureRandom random = new SecureRandom();

    OrderService(OrderRepository orders, OfferRepository offers) {
        this.orders = orders;
        this.offers = offers;
    }

    @Transactional
    public OrderView place(OrderRequest request) {
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        request.lines().forEach(l -> quantities.merge(l.offerId(), l.quantity(), Integer::sum));
        Map<Long, Offer> found = offersById(quantities.keySet().stream().toList());

        CustomerOrder order = new CustomerOrder(newReference(), request);
        quantities.forEach((offerId, quantity) -> {
            Offer offer = found.get(offerId);
            if (offer == null || !offer.getGame().isPublished()) {
                throw new ConflictException("Un jeu de votre panier n'est plus en vente. Vérifiez votre panier.");
            }
            requireStock(offer, quantity);
            order.addLine(offer, quantity);
        });
        return OrderView.of(orders.save(order));
    }

    public OrderPage list(OrderStatus status, int page) {
        PageRequest pageable = PageRequest.of(Math.max(page, 0), PAGE_SIZE, Sort.by(Sort.Direction.DESC, "createdAt", "id"));
        var result = status == null ? orders.findAll(pageable) : orders.findByStatus(status, pageable);
        return new OrderPage(result.map(OrderView::of).getContent(), result.getNumber(), result.getTotalPages(),
                result.getTotalElements());
    }

    public long countNew() {
        return orders.countByStatus(OrderStatus.NEW);
    }

    @Transactional
    public OrderView changeStatus(Long id, OrderStatus next) {
        CustomerOrder order = orders.findById(id)
                .orElseThrow(() -> new NotFoundException("Cette commande n'existe pas."));
        OrderStatus current = order.getStatus();
        if (!current.canBecome(next)) {
            throw new ConflictException("Cette commande a déjà changé de statut. Rechargez la page.");
        }
        if (next == OrderStatus.CONFIRMED) {
            moveStock(order, -1);
        } else if (current == OrderStatus.CONFIRMED && next == OrderStatus.CANCELLED) {
            moveStock(order, 1);
        }
        order.setStatus(next);
        return OrderView.of(orders.saveAndFlush(order));
    }

    private void moveStock(CustomerOrder order, int direction) {
        Map<Long, Offer> found = offersById(
                order.getLines().stream().map(OrderLine::getOfferId).filter(Objects::nonNull).toList());
        for (OrderLine line : order.getLines()) {
            Offer offer = line.getOfferId() == null ? null : found.get(line.getOfferId());
            if (direction < 0) {
                if (offer == null) {
                    throw new ConflictException(
                            line.getTitle() + " (" + line.getPlatform() + ") n'est plus au catalogue.");
                }
                requireStock(offer, line.getQuantity());
            }
            if (offer != null) {
                offer.changeStock(direction * line.getQuantity());
            }
        }
    }

    private Map<Long, Offer> offersById(List<Long> ids) {
        return offers.findByIdIn(ids).stream().collect(Collectors.toMap(Offer::getId, Function.identity()));
    }

    private static void requireStock(Offer offer, int quantity) {
        if (offer.getStock() < quantity) {
            throw new ConflictException("Stock insuffisant pour %s (%s) : %d disponible(s)."
                    .formatted(offer.getGame().getTitle(), offer.getPlatform(), offer.getStock()));
        }
    }

    private String newReference() {
        return "BP-" + random.ints(6, 0, REFERENCE_CHARS.length())
                .mapToObj(i -> String.valueOf(REFERENCE_CHARS.charAt(i)))
                .collect(Collectors.joining());
    }
}
