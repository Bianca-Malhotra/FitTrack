package com.fittrack.dto.microwin;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MicroWinResponse {

    private String title;
    private String message;
    private String actionType;

    private Double targetValue;
    private Double currentValue;
    private Double remainingValue;
}