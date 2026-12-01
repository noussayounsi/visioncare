package tn.visioncare.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.visioncare.backend.domain.Glasses;

public interface GlassesRepository extends JpaRepository<Glasses, Long> {

    boolean existsByReferenceIgnoreCase(String reference);

    boolean existsByReferenceIgnoreCaseAndIdNot(String reference, Long id);
}
