package tn.visioncare.backend.web.brand;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import tn.visioncare.backend.domain.Brand;
import tn.visioncare.backend.service.BrandService;

import java.util.List;

@RestController
@RequestMapping("/api/brands")
@Tag(name = "Marques", description = "Gestion du catalogue de marques")
public class BrandController {

    private final BrandService brandService;

    public BrandController(BrandService brandService) {
        this.brandService = brandService;
    }

    @GetMapping
    @Operation(summary = "Lister les marques")
    public List<BrandResponse> findAll() {
        return brandService.findAll().stream().map(BrandResponse::from).toList();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulter une marque")
    public BrandResponse findById(@PathVariable Long id) {
        return BrandResponse.from(brandService.findById(id));
    }

    @PostMapping
    @Operation(summary = "Créer une marque")
    public ResponseEntity<BrandResponse> create(@Valid @RequestBody BrandRequest request) {
        Brand createdBrand = brandService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(BrandResponse.from(createdBrand));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier une marque")
    public BrandResponse update(@PathVariable Long id, @Valid @RequestBody BrandRequest request) {
        return BrandResponse.from(brandService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une marque")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        brandService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
