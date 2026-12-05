package tn.visioncare.backend.web.glasses;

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
import tn.visioncare.backend.domain.Glasses;
import tn.visioncare.backend.service.GlassesService;

import java.util.List;

@RestController
@RequestMapping("/api/glasses")
@Tag(name = "Lunettes", description = "Catalogue de lunettes de vue et solaires")
public class GlassesController {

    private final GlassesService glassesService;

    public GlassesController(GlassesService glassesService) {
        this.glassesService = glassesService;
    }

    @GetMapping
    @Operation(summary = "Lister les lunettes", description = "Retourne toutes les montures (vue et soleil), avec leur marque et leur prix en TND. Accès public.",
            responses = {@ApiResponse(responseCode = "200", description = "Liste des montures")})
    public List<GlassesResponse> findAll() {
        return glassesService.findAll().stream().map(GlassesResponse::from).toList();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulter une monture", description = "Retourne le détail d'une monture. Accès public.",
            responses = {@ApiResponse(responseCode = "200", description = "Monture trouvée"), @ApiResponse(responseCode = "404", description = "Monture inexistante")})
    public GlassesResponse findById(@Parameter(description = "Identifiant technique", example = "1") @PathVariable Long id) {
        return GlassesResponse.from(glassesService.findById(id));
    }

    @PostMapping
    @Operation(summary = "Créer une monture", description = "Corps : GlassesRequest (marque, nom, prix TND, type PRESCRIPTION ou SUNGLASSES, forme, matière, couleur...). Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "201", description = "Monture créée"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide (validation)"), @ApiResponse(responseCode = "401", description = "Non connecté"), @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis"), @ApiResponse(responseCode = "404", description = "Marque inexistante"), @ApiResponse(responseCode = "409", description = "Référence déjà utilisée")})
    public ResponseEntity<GlassesResponse> create(@Valid @RequestBody GlassesRequest request) {
        Glasses createdGlasses = glassesService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(GlassesResponse.from(createdGlasses));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier une monture", description = "Remplace toutes les données de la monture. Corps : GlassesRequest. Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "200", description = "Monture modifiée"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide (validation)"), @ApiResponse(responseCode = "401", description = "Non connecté"), @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis"), @ApiResponse(responseCode = "404", description = "Monture ou marque inexistante"), @ApiResponse(responseCode = "409", description = "Référence déjà utilisée")})
    public GlassesResponse update(@Parameter(description = "Identifiant technique", example = "1") @PathVariable Long id, @Valid @RequestBody GlassesRequest request) {
        return GlassesResponse.from(glassesService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une monture", description = "Supprime définitivement la monture. Réservé ADMIN.",
            responses = {@ApiResponse(responseCode = "204", description = "Monture supprimée"), @ApiResponse(responseCode = "401", description = "Non connecté"), @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis"), @ApiResponse(responseCode = "404", description = "Monture inexistante")})
    public ResponseEntity<Void> delete(@Parameter(description = "Identifiant technique", example = "1") @PathVariable Long id) {
        glassesService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
