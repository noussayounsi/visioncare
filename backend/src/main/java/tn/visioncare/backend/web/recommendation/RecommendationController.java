package tn.visioncare.backend.web.recommendation;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.visioncare.backend.service.RecommendationService;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
@Tag(name = "Recommandations", description = "Suggestions de montures selon les préférences")
public class RecommendationController {
    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @PostMapping
    @Operation(summary = "Calculer des recommandations indicatives", description = "Corps : budget TND (0 à 5000), type optionnel et préférences (formes, couleurs, matières, marques, styles). Retourne au plus 6 montures avec un score de 0 à 100, les raisons et un compromis. Pondération : budget 30, forme 25, couleur 15, matière 15, marque 10, style 5. Ne calcule aucune correction optique.",
            responses = {@ApiResponse(responseCode = "200", description = "Classement des montures"), @ApiResponse(responseCode = "400", description = "Corps de requête invalide (validation)")})
    public List<RecommendationResponse> preview(@Valid @RequestBody RecommendationRequest request) {
        return recommendationService.recommend(request);
    }
}
