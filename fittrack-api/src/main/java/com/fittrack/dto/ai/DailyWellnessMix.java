package com.fittrack.dto.ai;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DailyWellnessMix {

    private String title;

    private String dailyFocus;

    private String microWin;

    private String activityInsight;

    private String nutritionInsight;

    private String recoveryInsight;

    private String momentumMessage;

    private String encouragement;
}