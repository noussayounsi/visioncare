package tn.visioncare.backend.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.visioncare.backend.domain.Glasses;

import java.util.List;
import java.util.Optional;

public interface GlassesRepository extends JpaRepository<Glasses, Long> {

    @Override
    @EntityGraph(attributePaths = "brand")
    List<Glasses> findAll();

    @Override
    @EntityGraph(attributePaths = "brand")
    Optional<Glasses> findById(Long id);

    boolean existsByReferenceIgnoreCase(String reference);

    boolean existsByReferenceIgnoreCaseAndIdNot(String reference, Long id);
}
