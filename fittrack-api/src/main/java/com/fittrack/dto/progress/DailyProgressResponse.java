package com.fittrack.dto.progress;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DailyProgressResponse {

    private Double overallProgress;
    private Integer completedGoals;
    private Integer totalGoals;
    private String status;
}