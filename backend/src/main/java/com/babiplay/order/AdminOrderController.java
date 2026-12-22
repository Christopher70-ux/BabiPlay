package com.babiplay.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/orders")
class AdminOrderController {

    record StatusRequest(@NotNull OrderStatus status) {
    }

    record NewOrders(long count) {
    }

    private final OrderService orders;

    AdminOrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping
    OrderService.OrderPage list(@RequestParam(required = false) OrderStatus status,
                                @RequestParam(defaultValue = "0") int page) {
        return orders.list(status, page);
    }

    @GetMapping("/new-count")
    NewOrders newCount() {
        return new NewOrders(orders.countNew());
    }

    @PutMapping("/{id}/status")
    OrderView changeStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return orders.changeStatus(id, request.status());
    }
}
