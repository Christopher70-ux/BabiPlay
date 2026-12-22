package com.babiplay.shop;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopServiceRepository extends JpaRepository<ShopService, Long> {

    List<ShopService> findAllByOrderBySortOrderAscIdAsc();

    List<ShopService> findByPublishedTrueOrderBySortOrderAscIdAsc();
}
