package tn.visioncare.backend.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tn.visioncare.backend.domain.Brand;
import tn.visioncare.backend.domain.Glasses;
import tn.visioncare.backend.domain.GlassesType;
import tn.visioncare.backend.repository.GlassesRepository;
import tn.visioncare.backend.web.recommendation.RecommendationRequest;
import tn.visioncare.backend.web.recommendation.RecommendationResponse;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RecommendationServiceTest {

    @Mock
    private GlassesRepository repository;

    @InjectMocks
    private RecommendationService service;

    private static Glasses glasses(String name, String price, String shape) {
        return new Glasses(new Brand("Norvik", "Suède", null), name, null, null, new BigDecimal(price),
                GlassesType.PRESCRIPTION, shape, "acetate", "noir", "classique", null, true);
    }

    @Test
    void scoresLikeTheReferenceModelAndExcludesFramesTooFarAboveBudget() {
        when(repository.findAll()).thenReturn(List.of(
                glasses("Ronde", "100.000", "ronde"),      // in budget, wanted shape
                glasses("Carree", "100.000", "carree"),    // in budget, other shape
                glasses("Proche", "115.000", "ronde"),     // 15 % above budget: half budget score
                glasses("Trop chere", "131.000", "ronde")  // more than 30 % above: excluded
        ));

        List<RecommendationResponse> result = service.recommend(new RecommendationRequest(
                new BigDecimal("100"), null, List.of("ronde"), List.of(), List.of(), List.of(), List.of()));

        assertThat(result).extracting(r -> r.glasses().name()).containsExactly("Ronde", "Proche", "Carree");
        // budget 30×1 + shape 25×1 + four criteria without preference at 0.5 (15+15+10+5)/2 = 77.5 → 78
        assertThat(result.get(0).score()).isEqualTo(78);
        assertThat(result.get(0).reasons()).contains("0 TND sous votre budget", "Forme ronde comme demandé");
        assertThat(result.get(1).compromise()).isEqualTo("15 TND au-dessus de votre budget");
        assertThat(result.get(2).compromise()).isEqualTo("Forme différente de votre choix");
    }
}
