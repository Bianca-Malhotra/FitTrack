package com.fittrack.dto.goal;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoalProgressResponse {

    private MetricProgress steps;
    private MetricProgress water;
    private MetricProgress sleep;
    private MetricProgress workout;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MetricProgress {

        private Double current;
        private Double target;
        private Double progress;
        private Boolean completed;
    }
}