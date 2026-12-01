package tn.visioncare.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.visioncare.backend.domain.Brand;

public interface BrandRepository extends JpaRepository<Brand, Long> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}
