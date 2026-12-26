package com.fittrack.controller;

import com.fittrack.dto.WeeklyInsightResponse;
import com.fittrack.service.WeeklyInsightService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class WeeklyInsightController {

    private final WeeklyInsightService weeklyInsightService;

    public WeeklyInsightController(
            WeeklyInsightService weeklyInsightService) {

        this.weeklyInsightService = weeklyInsightService;
    }

    @GetMapping("/api/insights/weekly")
    public WeeklyInsightResponse getWeeklyInsights() {

        return weeklyInsightService.getWeeklyInsights();
    }
}