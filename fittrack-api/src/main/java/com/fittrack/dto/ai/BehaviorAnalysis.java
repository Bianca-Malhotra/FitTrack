package com.fittrack.dto.ai;

import lombok.*;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BehaviorAnalysis {

    private List<String> strengths;

    private List<String> improvementAreas;

    private List<String> opportunities;

    private String primaryFocus;

    private String encouragement;

    private Integer goalCompletionPercentage;
}