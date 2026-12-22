package com.babiplay.order;

import com.babiplay.catalog.Offer;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Entity
public class CustomerOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String reference;
    private Instant createdAt;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "varchar(12)")
    private OrderStatus status;
    private String customerName;
    private String phone;
    private String city;
    private String note;
    private BigDecimal total;

    @Version
    private int version;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    @OrderBy("id")
    private List<OrderLine> lines = new ArrayList<>();

    protected CustomerOrder() {
    }

    CustomerOrder(String reference, OrderRequest request) {
        this.reference = reference;
        this.createdAt = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        this.status = OrderStatus.NEW;
        this.customerName = request.customerName().strip();
        this.phone = request.phone().strip();
        this.city = request.city().strip();
        this.note = request.note() == null || request.note().isBlank() ? null : request.note().strip();
        this.total = BigDecimal.ZERO;
    }

    void addLine(Offer offer, int quantity) {
        OrderLine line = new OrderLine(this, offer, quantity);
        lines.add(line);
        total = total.add(line.total());
    }

    void setStatus(OrderStatus status) {
        this.status = status;
    }

    public Long getId() { return id; }
    public String getReference() { return reference; }
    public Instant getCreatedAt() { return createdAt; }
    public OrderStatus getStatus() { return status; }
    public String getCustomerName() { return customerName; }
    public String getPhone() { return phone; }
    public String getCity() { return city; }
    public String getNote() { return note; }
    public BigDecimal getTotal() { return total; }
    public List<OrderLine> getLines() { return lines; }
}
