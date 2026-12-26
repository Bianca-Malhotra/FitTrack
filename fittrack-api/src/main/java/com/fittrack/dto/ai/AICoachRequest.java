package com.fittrack.dto.ai;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AICoachRequest {

    private String message;
}