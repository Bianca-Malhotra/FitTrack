package com.fittrack.controller;

import com.fittrack.dto.NutritionSummaryResponse;
import com.fittrack.service.NutritionService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/nutrition")
public class NutritionController {

    private final NutritionService nutritionService;

    public NutritionController(
            NutritionService nutritionService) {

        this.nutritionService = nutritionService;
    }

    @GetMapping("/summary")
    public NutritionSummaryResponse getSummary() {
        return nutritionService.getTodaySummary();
    }
}