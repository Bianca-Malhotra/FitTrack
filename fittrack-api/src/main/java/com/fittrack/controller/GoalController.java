package com.fittrack.controller;

import com.fittrack.entity.Goal;
import com.fittrack.service.GoalService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @PostMapping
    public Goal createGoal(@RequestBody Goal goal) {
        return goalService.save(goal);
    }

    @GetMapping("/{id}")
    public Goal getGoal(@PathVariable Long id) {
        return goalService.getById(id);
    }

    @GetMapping
    public List<Goal> getAllGoals() {
        return goalService.getAllGoals();
    }
}