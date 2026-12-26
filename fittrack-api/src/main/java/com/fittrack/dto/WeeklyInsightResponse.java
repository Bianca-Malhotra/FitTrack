package com.fittrack.dto;

import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WeeklyInsightResponse {

    private Double averageSteps;

    private Double averageSleep;

    private Double averageWater;

    private Integer weeklyScore;

    private List<String> wins;

    private List<String> focusAreas;
}