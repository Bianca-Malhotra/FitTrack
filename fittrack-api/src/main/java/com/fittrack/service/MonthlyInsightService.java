package com.fittrack.service;

import com.fittrack.dto.MonthlyInsightResponse;
import com.fittrack.entity.DailyMetric;
import com.fittrack.entity.User;
import com.fittrack.repository.DailyMetricRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

@Service
public class MonthlyInsightService {

    private final DailyMetricRepository dailyMetricRepository;
    private final UserRepository userRepository;

    public MonthlyInsightService(
            DailyMetricRepository dailyMetricRepository,
            UserRepository userRepository) {

        this.dailyMetricRepository = dailyMetricRepository;
        this.userRepository = userRepository;
    }

    public MonthlyInsightResponse getMonthlyInsights() {

        User user = getCurrentUser();

        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(29);

        List<DailyMetric> metrics =
                dailyMetricRepository.findByUserAndDateBetween(
                        user,
                        start,
                        end
                );

        if (metrics.isEmpty()) {

            return MonthlyInsightResponse.builder()
                    .averageSteps(0.0)
                    .averageSleep(0.0)
                    .averageWater(0.0)
                    .monthlyScore(0)
                    .topAchievement("No data available")
                    .focusArea("Start tracking daily metrics")
                    .overallStatus("No Activity")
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

        if (avgSteps >= 8000) {
            score += 35;
        }

        if (avgSleep >= 7) {
            score += 35;
        }

        if (avgWater >= 2.5) {
            score += 30;
        }

        String topAchievement =
                score >= 70
                        ? "Maintained strong wellness habits"
                        : "Building healthy routines";

        String focusArea =
                avgSleep < 7
                        ? "Improve sleep consistency"
                        : avgWater < 2.5
                        ? "Increase hydration"
                        : avgSteps < 8000
                        ? "Increase daily activity"
                        : "Keep up the great work";

        String overallStatus =
                score >= 80
                        ? "Strong Month"
                        : score >= 60
                        ? "Good Progress"
                        : "Needs Attention";

        return MonthlyInsightResponse.builder()
                .averageSteps(avgSteps)
                .averageSleep(avgSleep)
                .averageWater(avgWater)
                .monthlyScore(score)
                .topAchievement(topAchievement)
                .focusArea(focusArea)
                .overallStatus(overallStatus)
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