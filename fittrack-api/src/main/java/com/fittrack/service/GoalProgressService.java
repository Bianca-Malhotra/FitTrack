package com.fittrack.service;

import com.fittrack.dto.goal.GoalProgressResponse;
import com.fittrack.entity.DailyMetric;
import com.fittrack.entity.Goal;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class GoalProgressService {

    private final GoalService goalService;
    private final DailyMetricService dailyMetricService;

    public GoalProgressService(
            GoalService goalService,
            DailyMetricService dailyMetricService) {

        this.goalService = goalService;
        this.dailyMetricService = dailyMetricService;
    }

    public GoalProgressResponse getTodayProgress() {

        List<Goal> goals = goalService.getAllGoals();
        List<DailyMetric> metrics = dailyMetricService.getAllMetrics();

        if (goals.isEmpty()) {
            return GoalProgressResponse.builder()
                    .build();
        }

        Goal goal = goals.get(0);

        DailyMetric today = metrics.stream()
                .filter(metric -> metric.getDate() != null)
                .filter(metric -> metric.getDate().equals(LocalDate.now()))
                .findFirst()
                .orElse(null);

        if (today == null) {
            return GoalProgressResponse.builder()
                    .steps(createProgress(
                            null,
                            goal.getDailyStepGoal() != null
                                    ? goal.getDailyStepGoal().doubleValue()
                                    : null
                    ))
                    .water(createProgress(
                            null,
                            goal.getDailyWaterGoal()
                    ))
                    .sleep(createProgress(
                            null,
                            goal.getDailySleepGoal()
                    ))
                    .workout(createWorkoutProgress(
                            false,
                            goal.getDailyWorkoutGoal()
                    ))
                    .build();
        }

        return GoalProgressResponse.builder()
                .steps(createProgress(
                        today.getSteps() != null
                                ? today.getSteps().doubleValue()
                                : null,
                        goal.getDailyStepGoal() != null
                                ? goal.getDailyStepGoal().doubleValue()
                                : null
                ))
                .water(createProgress(
                        today.getWaterLiters(),
                        goal.getDailyWaterGoal()
                ))
                .sleep(createProgress(
                        today.getSleepHours(),
                        goal.getDailySleepGoal()
                ))
                .workout(createWorkoutProgress(
                        Boolean.TRUE.equals(today.getWorkoutCompleted()),
                        goal.getDailyWorkoutGoal()
                ))
                .build();
    }

    private GoalProgressResponse.MetricProgress createProgress(
            Double current,
            Double target) {

        // Prevent negative historical values from reducing goal progress.
        // This does not change the stored database record.
        if (current != null && current < 0) {
            current = 0.0;
        }

        if (target == null || target <= 0) {
            return GoalProgressResponse.MetricProgress.builder()
                    .current(current)
                    .target(target)
                    .progress(0.0)
                    .completed(false)
                    .build();
        }

        double safeCurrent = current != null ? current : 0.0;

        double progress = (safeCurrent / target) * 100.0;

        progress = Math.min(progress, 100.0);

        return GoalProgressResponse.MetricProgress.builder()
                .current(current)
                .target(target)
                .progress(progress)
                .completed(safeCurrent >= target)
                .build();
    }

    private GoalProgressResponse.MetricProgress createWorkoutProgress(
            boolean completed,
            Boolean goalEnabled) {

        if (!Boolean.TRUE.equals(goalEnabled)) {
            return GoalProgressResponse.MetricProgress.builder()
                    .current(0.0)
                    .target(1.0)
                    .progress(0.0)
                    .completed(false)
                    .build();
        }

        return GoalProgressResponse.MetricProgress.builder()
                .current(completed ? 1.0 : 0.0)
                .target(1.0)
                .progress(completed ? 100.0 : 0.0)
                .completed(completed)
                .build();
    }
}