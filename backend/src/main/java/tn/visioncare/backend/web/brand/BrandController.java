package tn.visioncare.backend.web.brand;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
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
    @Operation(summary = "Lister les marques", description = "Retourne toutes les marques. Accès public.",
            responses = {@ApiResponse(responseCode = "200", description = "Liste des marques")})
    public List<BrandResponse> findAll() {
        return brandService.findAll().stream().map(BrandResponse::from).toList();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulter une marque", description = "Retourne une marque. Accès public.",
            responses = {@ApiResponse(responseCode = "200", description = "Marque trouvée"), @ApiResponse(responseCode = "404", description = "Marque inexistante")})
    public BrandResponse findById(@Parameter(description = "Identifiant technique", example = "1") @PathVariable Long id) {
        return BrandResponse.from(brandService.findById(id));
    }

    @PostMapping
    @Operation(summary = "Créer une marque", description = "Corps : BrandRequest (nom obligatoire, pays, description). Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "201", description = "Marque créée"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide (validation)"), @ApiResponse(responseCode = "401", description = "Non connecté"), @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis"), @ApiResponse(responseCode = "409", description = "Nom de marque déjà utilisé")})
    public ResponseEntity<BrandResponse> create(@Valid @RequestBody BrandRequest request) {
        Brand createdBrand = brandService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(BrandResponse.from(createdBrand));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier une marque", description = "Corps : BrandRequest. Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "200", description = "Marque modifiée"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide (validation)"), @ApiResponse(responseCode = "401", description = "Non connecté"), @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis"), @ApiResponse(responseCode = "404", description = "Marque inexistante"), @ApiResponse(responseCode = "409", description = "Nom de marque déjà utilisé")})
    public BrandResponse update(@Parameter(description = "Identifiant technique", example = "1") @PathVariable Long id, @Valid @RequestBody BrandRequest request) {
        return BrandResponse.from(brandService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une marque", description = "Impossible si des montures utilisent la marque. Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "204", description = "Marque supprimée"), @ApiResponse(responseCode = "401", description = "Non connecté"), @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis"), @ApiResponse(responseCode = "404", description = "Marque inexistante"), @ApiResponse(responseCode = "409", description = "Marque utilisée par des montures")})
    public ResponseEntity<Void> delete(@Parameter(description = "Identifiant technique", example = "1") @PathVariable Long id) {
        brandService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
