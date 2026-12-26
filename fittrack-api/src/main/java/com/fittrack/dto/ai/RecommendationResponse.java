package com.fittrack.dto.ai;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationResponse {

    private String primaryAction;

    private String activityRecommendation;

    private String nutritionRecommendation;

    private String recoveryRecommendation;

    private String motivationalMessage;

    private String priority;
}