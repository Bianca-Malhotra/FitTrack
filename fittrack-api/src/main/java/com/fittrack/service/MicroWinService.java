package com.fittrack.service;

import com.fittrack.dto.microwin.MicroWinResponse;
import com.fittrack.entity.DailyMetric;
import com.fittrack.entity.Goal;
import org.springframework.stereotype.Service;

import java.util.List;
import java.time.LocalDate;

@Service
public class MicroWinService {

    private final GoalService goalService;
    private final DailyMetricService dailyMetricService;

    public MicroWinService(
            GoalService goalService,
            DailyMetricService dailyMetricService) {

        this.goalService = goalService;
        this.dailyMetricService = dailyMetricService;
    }

    public MicroWinResponse generateMicroWin() {

        List<Goal> goals = goalService.getAllGoals();
        List<DailyMetric> metrics = dailyMetricService.getAllMetrics();

        // No goals
        if (goals.isEmpty()) {
            return MicroWinResponse.builder()
                    .title("Set your first goal")
                    .message("Create a daily goal to unlock your first Micro-Win.")
                    .actionType("SET_GOAL")
                    .build();
        }

        Goal goal = goals.get(0);

        // Find today's latest metric
        DailyMetric today = metrics.stream()
                .filter(metric -> metric.getDate() != null)
                .filter(metric -> metric.getDate().equals(LocalDate.now()))
                .findFirst()            
                .orElse(null);

        // No activity recorded
        if (today == null) {
            return MicroWinResponse.builder()
                    .title("Start your day")
                    .message("Log today's activity and let's find your first Micro-Win.")
                    .actionType("LOG_ACTIVITY")
                    .build();
        }

        // 1. STEPS
        if (goal.getDailyStepGoal() != null
                && today.getSteps() != null
                && today.getSteps() < goal.getDailyStepGoal()) {

            int remaining =
                    goal.getDailyStepGoal() - today.getSteps();

            return MicroWinResponse.builder()
                    .title("A little more movement")
                    .message("Take a short walk to get closer to your step goal.")
                    .actionType("STEPS")
                    .targetValue(goal.getDailyStepGoal().doubleValue())
                    .currentValue(today.getSteps().doubleValue())
                    .remainingValue((double) remaining)
                    .build();
        }

        // 2. WATER
        if (goal.getDailyWaterGoal() != null
                && today.getWaterLiters() != null
                && today.getWaterLiters() < goal.getDailyWaterGoal()) {

            double remaining =
                    goal.getDailyWaterGoal() - today.getWaterLiters();

            return MicroWinResponse.builder()
                    .title("One more glass")
                    .message("Have some water and move a little closer to your daily goal.")
                    .actionType("WATER")
                    .targetValue(goal.getDailyWaterGoal())
                    .currentValue(today.getWaterLiters())
                    .remainingValue(remaining)
                    .build();
        }

        // 3. WORKOUT
        if (Boolean.TRUE.equals(goal.getDailyWorkoutGoal())
                && !Boolean.TRUE.equals(today.getWorkoutCompleted())) {

            return MicroWinResponse.builder()
                    .title("Make today count")
                    .message("A short workout is enough to create a small win today.")
                    .actionType("WORKOUT")
                    .build();
        }

        // 4. SLEEP
        if (goal.getDailySleepGoal() != null
                && today.getSleepHours() != null
                && today.getSleepHours() < goal.getDailySleepGoal()) {

            double remaining =
                    goal.getDailySleepGoal() - today.getSleepHours();

            return MicroWinResponse.builder()
                    .title("Prioritize recovery")
                    .message("Give your body the rest it needs tonight.")
                    .actionType("SLEEP")
                    .targetValue(goal.getDailySleepGoal())
                    .currentValue(today.getSleepHours())
                    .remainingValue(remaining)
                    .build();
        }

        // EVERYTHING IS ON TRACK
        return MicroWinResponse.builder()
                .title("You're on track ✨")
                .message("You've made solid progress today. Keep the momentum going.")
                .actionType("CELEBRATE")
                .build();
    }
}