package com.fittrack.controller;

import com.fittrack.dto.ConsistencyResponse;
import com.fittrack.service.ConsistencyService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/consistency")
public class ConsistencyController {

    private final ConsistencyService consistencyService;

    public ConsistencyController(
            ConsistencyService consistencyService) {

        this.consistencyService = consistencyService;
    }

    @GetMapping
    public ConsistencyResponse getConsistencyScore(
            @RequestParam Long metricId,
            @RequestParam Long goalId) {

        return consistencyService.calculate(
                metricId,
                goalId);
    }
}