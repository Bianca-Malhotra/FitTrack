package com.fittrack.controller;

import com.fittrack.dto.MonthlyInsightResponse;
import com.fittrack.service.MonthlyInsightService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MonthlyInsightController {

    private final MonthlyInsightService monthlyInsightService;

    public MonthlyInsightController(
            MonthlyInsightService monthlyInsightService) {

        this.monthlyInsightService = monthlyInsightService;
    }

    @GetMapping("/api/insights/monthly")
    public MonthlyInsightResponse getMonthlyInsights() {

        return monthlyInsightService.getMonthlyInsights();
    }
}