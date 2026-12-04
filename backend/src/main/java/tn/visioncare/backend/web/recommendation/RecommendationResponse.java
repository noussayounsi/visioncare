package tn.visioncare.backend.web.recommendation;

import tn.visioncare.backend.web.glasses.GlassesResponse;

import java.util.List;

public record RecommendationResponse(
        GlassesResponse glasses,
        int score,
        List<String> reasons,
        String compromise
) {}
