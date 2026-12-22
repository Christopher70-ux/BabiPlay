package com.babiplay.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GameRepository extends JpaRepository<Game, Long> {

    @EntityGraph(attributePaths = "offers")
    List<Game> findAllByOrderByTitleAsc();

    @EntityGraph(attributePaths = "offers")
    List<Game> findByPublishedTrueOrderByTitleAsc();

    @EntityGraph(attributePaths = "offers")
    Optional<Game> findBySlugAndPublishedTrue(String slug);

    boolean existsBySlug(String slug);
}
