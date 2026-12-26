package com.fittrack.controller;

import com.fittrack.dto.WellnessAdviceResponse;
import com.fittrack.service.WellnessCoachService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class WellnessCoachController {

    private final WellnessCoachService wellnessCoachService;

    public WellnessCoachController(
            WellnessCoachService wellnessCoachService) {

        this.wellnessCoachService = wellnessCoachService;
    }

    @GetMapping("/api/wellness/advice")
    public WellnessAdviceResponse getAdvice() {

        return wellnessCoachService.getAdvice();
    }
}