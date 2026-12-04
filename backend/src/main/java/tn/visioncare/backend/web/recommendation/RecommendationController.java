package tn.visioncare.backend.web.recommendation;

import io.swagger.v3.oas.annotations.Operation;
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

    @PostMapping("/preview")
    @Operation(summary = "Calculer des recommandations indicatives", description = "Ne calcule aucune correction optique et ne constitue pas un avis médical.")
    public List<RecommendationResponse> preview(@Valid @RequestBody RecommendationRequest request) {
        return recommendationService.recommend(request);
    }
}
