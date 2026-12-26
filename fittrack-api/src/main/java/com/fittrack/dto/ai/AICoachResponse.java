package com.fittrack.dto.ai;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AICoachResponse {

    private String response;

    private String focusArea;

    private String action;

    private String encouragement;
}