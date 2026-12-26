package com.fittrack.controller;

import com.fittrack.dto.goal.GoalProgressResponse;
import com.fittrack.service.GoalProgressService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/goal-progress")
public class GoalProgressController {

    private final GoalProgressService goalProgressService;

    public GoalProgressController(GoalProgressService goalProgressService) {
        this.goalProgressService = goalProgressService;
    }

    @GetMapping
    public GoalProgressResponse getTodayProgress() {
        return goalProgressService.getTodayProgress();
    }
}