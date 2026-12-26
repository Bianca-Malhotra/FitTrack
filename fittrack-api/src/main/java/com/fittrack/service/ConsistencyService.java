package com.fittrack.service;

import com.fittrack.dto.ConsistencyResponse;
import com.fittrack.entity.DailyMetric;
import com.fittrack.entity.Goal;
import com.fittrack.entity.User;
import com.fittrack.repository.DailyMetricRepository;
import com.fittrack.repository.GoalRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ConsistencyService {

    private final DailyMetricRepository dailyMetricRepository;
    private final GoalRepository goalRepository;
    private final UserRepository userRepository;

    public ConsistencyService(
            DailyMetricRepository dailyMetricRepository,
            GoalRepository goalRepository,
            UserRepository userRepository) {

        this.dailyMetricRepository = dailyMetricRepository;
        this.goalRepository = goalRepository;
        this.userRepository = userRepository;
    }

    public ConsistencyResponse calculate(
            Long metricId,
            Long goalId) {

        User user = getCurrentUser();

        DailyMetric metric =
                dailyMetricRepository.findByIdAndUser(
                        metricId,
                        user
                ).orElseThrow(() ->
                        new RuntimeException("Metric not found"));

        Goal goal =
                goalRepository.findByIdAndUser(
                        goalId,
                        user
                ).orElseThrow(() ->
                        new RuntimeException("Goal not found"));

        int score = 0;

        List<String> completed = new ArrayList<>();
        List<String> missed = new ArrayList<>();

        // Steps
        if (metric.getSteps() != null
                && goal.getDailyStepGoal() != null
                && metric.getSteps() >= goal.getDailyStepGoal()) {
            score += 25;
            completed.add("steps");
        } else {
            missed.add("steps");
        }

        // Water
        if (metric.getWaterLiters() != null
                && goal.getDailyWaterGoal() != null
                && metric.getWaterLiters() >= goal.getDailyWaterGoal()) {
            score += 25;
            completed.add("water");
        } else {
            missed.add("water");
        }

        // Sleep
        if (metric.getSleepHours() != null
                && goal.getDailySleepGoal() != null
                && metric.getSleepHours() >= goal.getDailySleepGoal()) {
            score += 25;
            completed.add("sleep");
        } else {
            missed.add("sleep");
        }

        // Workout
        if (Boolean.TRUE.equals(metric.getWorkoutCompleted())) {
            score += 25;
            completed.add("workout");
        } else {
            missed.add("workout");
        }

        return ConsistencyResponse.builder()
                .score(score)
                .completed(completed)
                .missed(missed)
                .build();
    }

    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }
}