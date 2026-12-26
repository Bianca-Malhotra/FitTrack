package com.fittrack.controller;

import com.fittrack.entity.Meal;
import com.fittrack.service.MealService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meals")
public class MealController {

    private final MealService mealService;

    public MealController(MealService mealService) {
        this.mealService = mealService;
    }

    @PostMapping
    public Meal createMeal(@RequestBody Meal meal) {
        return mealService.save(meal);
    }

    @GetMapping("/{id}")
    public Meal getMeal(@PathVariable Long id) {
        return mealService.getById(id);
    }

    @GetMapping
    public List<Meal> getAllMeals() {
        return mealService.getAllMeals();
    }
}