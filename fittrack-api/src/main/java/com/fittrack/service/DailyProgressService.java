package com.fittrack.service;

import com.fittrack.dto.goal.GoalProgressResponse;
import com.fittrack.dto.progress.DailyProgressResponse;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class DailyProgressService {

    private final GoalProgressService goalProgressService;

    public DailyProgressService(GoalProgressService goalProgressService) {
        this.goalProgressService = goalProgressService;
    }

    public DailyProgressResponse getTodayProgress() {

        GoalProgressResponse progress =
                goalProgressService.getTodayProgress();

        List<GoalProgressResponse.MetricProgress> metrics =
                new ArrayList<>();

        metrics.add(progress.getSteps());
        metrics.add(progress.getWater());
        metrics.add(progress.getSleep());
        metrics.add(progress.getWorkout());

        // Keep only configured goals
        List<GoalProgressResponse.MetricProgress> activeGoals =
                metrics.stream()
                        .filter(metric -> metric != null)
                        .filter(metric -> metric.getTarget() != null)
                        .toList();

        // No active goals
        if (activeGoals.isEmpty()) {
            return DailyProgressResponse.builder()
                    .overallProgress(0.0)
                    .completedGoals(0)
                    .totalGoals(0)
                    .status("NO_GOALS")
                    .build();
        }

        double totalProgress = activeGoals.stream()
                .mapToDouble(metric ->
                        metric.getProgress() != null
                                ? metric.getProgress()
                                : 0.0)
                .sum();

        int completedGoals = (int) activeGoals.stream()
                .filter(metric ->
                        Boolean.TRUE.equals(metric.getCompleted()))
                .count();

        int totalGoals = activeGoals.size();

        double overallProgress =
                totalProgress / totalGoals;

        String status = determineStatus(overallProgress);

        return DailyProgressResponse.builder()
                .overallProgress(overallProgress)
                .completedGoals(completedGoals)
                .totalGoals(totalGoals)
                .status(status)
                .build();
    }

    private String determineStatus(double progress) {

        if (progress >= 100.0) {
            return "ALL_GOALS_COMPLETE";
        }

        if (progress >= 75.0) {
            return "ALMOST_THERE";
        }

        if (progress >= 50.0) {
            return "GOOD_PROGRESS";
        }

        if (progress >= 25.0) {
            return "GETTING_STARTED";
        }

        return "JUST_STARTING";
    }
}