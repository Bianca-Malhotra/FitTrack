package com.fittrack.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NutritionSummaryResponse {

    private Integer totalCalories;

    private Double totalProtein;

    private Double totalCarbs;

    private Double totalFat;

    private Double totalFiber;
}