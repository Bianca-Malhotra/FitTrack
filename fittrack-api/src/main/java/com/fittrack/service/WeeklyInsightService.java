package com.fittrack.service;

import com.fittrack.dto.WeeklyInsightResponse;
import com.fittrack.entity.DailyMetric;
import com.fittrack.entity.User;
import com.fittrack.repository.DailyMetricRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
public class WeeklyInsightService {

    private final DailyMetricRepository dailyMetricRepository;
    private final UserRepository userRepository;

    public WeeklyInsightService(
            DailyMetricRepository dailyMetricRepository,
            UserRepository userRepository) {

        this.dailyMetricRepository = dailyMetricRepository;
        this.userRepository = userRepository;
    }

    public WeeklyInsightResponse getWeeklyInsights() {

        User user = getCurrentUser();

        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(6);

        List<DailyMetric> metrics =
                dailyMetricRepository.findByUserAndDateBetween(
                        user,
                        start,
                        end
                );

        if (metrics.isEmpty()) {

            return WeeklyInsightResponse.builder()
                    .averageSteps(0.0)
                    .averageSleep(0.0)
                    .averageWater(0.0)
                    .weeklyScore(0)
                    .wins(List.of())
                    .focusAreas(List.of(
                            "Start tracking daily metrics"
                    ))
                    .build();
        }

        double avgSteps = metrics.stream()
                .map(DailyMetric::getSteps)
                .filter(Objects::nonNull)
                .mapToInt(Integer::intValue)
                .average()
                .orElse(0);

        double avgSleep = metrics.stream()
                .map(DailyMetric::getSleepHours)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .average()
                .orElse(0);

        double avgWater = metrics.stream()
                .map(DailyMetric::getWaterLiters)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .average()
                .orElse(0);

        int score = 0;

        List<String> wins = new ArrayList<>();
        List<String> focusAreas = new ArrayList<>();

        // Steps
        if (avgSteps >= 8000) {
            score += 35;
            wins.add("Excellent step consistency");
        } else {
            focusAreas.add("Increase daily activity");
        }

        // Sleep
        if (avgSleep >= 7) {
            score += 35;
            wins.add("Healthy sleep duration");
        } else {
            focusAreas.add("Improve sleep consistency");
        }

        // Water
        if (avgWater >= 2.5) {
            score += 30;
            wins.add("Good hydration habits");
        } else {
            focusAreas.add("Increase water intake");
        }

        return WeeklyInsightResponse.builder()
                .averageSteps(avgSteps)
                .averageSleep(avgSleep)
                .averageWater(avgWater)
                .weeklyScore(score)
                .wins(wins)
                .focusAreas(focusAreas)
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