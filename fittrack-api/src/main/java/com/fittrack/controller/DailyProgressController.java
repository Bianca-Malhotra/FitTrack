package com.fittrack.controller;

import com.fittrack.dto.progress.DailyProgressResponse;
import com.fittrack.service.DailyProgressService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/daily-progress")
public class DailyProgressController {

    private final DailyProgressService dailyProgressService;

    public DailyProgressController(DailyProgressService dailyProgressService) {
        this.dailyProgressService = dailyProgressService;
    }

    @GetMapping
    public DailyProgressResponse getTodayProgress() {
        return dailyProgressService.getTodayProgress();
    }
}