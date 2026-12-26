package com.fittrack.controller;

import com.fittrack.entity.DailyMetric;
import com.fittrack.service.DailyMetricService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/daily-metrics")
public class DailyMetricController {

    private final DailyMetricService dailyMetricService;

    public DailyMetricController(
            DailyMetricService dailyMetricService) {
        this.dailyMetricService = dailyMetricService;
    }

    @PostMapping
    public DailyMetric createMetric(
            @Valid @RequestBody DailyMetric dailyMetric) {

        return dailyMetricService.save(dailyMetric);
    }

    @GetMapping("/{id}")
    public DailyMetric getMetric(
            @PathVariable Long id) {

        return dailyMetricService.getById(id);
    }

    @GetMapping
    public List<DailyMetric> getAllMetrics() {
        return dailyMetricService.getAllMetrics();
    }
}