package com.fittrack.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MonthlyInsightResponse {

    private Double averageSteps;

    private Double averageSleep;

    private Double averageWater;

    private Integer monthlyScore;

    private String topAchievement;

    private String focusArea;

    private String overallStatus;
}