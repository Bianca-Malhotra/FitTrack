package com.fittrack.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WellnessAdviceResponse {

    private Integer overallHealthScore;

    private String priority;

    private String motivation;

    private String nutritionTip;

    private String fitnessTip;
}