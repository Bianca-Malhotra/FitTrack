package com.fittrack.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MomentumResponse {

    private Integer momentumScore;

    private String stepsTrend;

    private String sleepTrend;

    private String waterTrend;

    private String overallStatus;
}