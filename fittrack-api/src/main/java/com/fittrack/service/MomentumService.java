package com.fittrack.service;

import com.fittrack.dto.MomentumResponse;
import com.fittrack.entity.DailyMetric;
import com.fittrack.entity.User;
import com.fittrack.repository.DailyMetricRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class MomentumService {

    private final DailyMetricRepository dailyMetricRepository;
    private final UserRepository userRepository;

    public MomentumService(
            DailyMetricRepository dailyMetricRepository,
            UserRepository userRepository) {

        this.dailyMetricRepository = dailyMetricRepository;
        this.userRepository = userRepository;
    }

    public MomentumResponse getMomentum() {

        User user = getCurrentUser();

        List<DailyMetric> metrics =
                dailyMetricRepository.findByUser(user);

        if (metrics.isEmpty()) {
            return MomentumResponse.builder()
                    .momentumScore(0)
                    .stepsTrend("No Data")
                    .sleepTrend("No Data")
                    .waterTrend("No Data")
                    .overallStatus("Start Tracking")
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

        return MomentumResponse.builder()
                .momentumScore(score)
                .stepsTrend(
                        avgSteps >= 8000
                                ? "Improving"
                                : "Needs Improvement"
                )
                .sleepTrend(
                        avgSleep >= 7
                                ? "Improving"
                                : "Needs Improvement"
                )
                .waterTrend(
                        avgWater >= 2.5
                                ? "Improving"
                                : "Needs Improvement"
                )
                .overallStatus(
                        score >= 70
                                ? "Positive Momentum"
                                : "Building Momentum"
                )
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