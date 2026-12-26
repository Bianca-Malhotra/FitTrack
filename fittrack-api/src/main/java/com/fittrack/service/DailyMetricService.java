package com.fittrack.service;

import com.fittrack.entity.DailyMetric;
import com.fittrack.entity.User;
import com.fittrack.repository.DailyMetricRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class DailyMetricService {

    private final DailyMetricRepository dailyMetricRepository;
    private final UserRepository userRepository;

    public DailyMetricService(
            DailyMetricRepository dailyMetricRepository,
            UserRepository userRepository) {

        this.dailyMetricRepository = dailyMetricRepository;
        this.userRepository = userRepository;
    }

    public DailyMetric save(DailyMetric dailyMetric) {

        validateMetric(dailyMetric);

        User user = getCurrentUser();

        if (dailyMetric.getDate() == null) {
            dailyMetric.setDate(LocalDate.now());
        }

        Optional<DailyMetric> existingMetric =
                dailyMetricRepository.findByUserAndDate(
                        user,
                        dailyMetric.getDate()
                );

        if (existingMetric.isPresent()) {

            DailyMetric existing = existingMetric.get();

            existing.setSteps(dailyMetric.getSteps());
            existing.setCaloriesConsumed(dailyMetric.getCaloriesConsumed());
            existing.setCaloriesBurned(dailyMetric.getCaloriesBurned());
            existing.setWaterLiters(dailyMetric.getWaterLiters());
            existing.setSleepHours(dailyMetric.getSleepHours());
            existing.setWorkoutCompleted(dailyMetric.getWorkoutCompleted());
            existing.setMood(dailyMetric.getMood());
            existing.setEnergyLevel(dailyMetric.getEnergyLevel());

            return dailyMetricRepository.save(existing);
        }

        dailyMetric.setUser(user);

        return dailyMetricRepository.save(dailyMetric);
    }

    private void validateMetric(DailyMetric metric) {

        if (metric == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Daily metric cannot be null"
            );
        }

        if (metric.getSteps() != null && metric.getSteps() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Steps cannot be negative"
            );
        }

        if (metric.getCaloriesConsumed() != null
                && metric.getCaloriesConsumed() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Calories consumed cannot be negative"
            );
        }

        if (metric.getCaloriesBurned() != null
                && metric.getCaloriesBurned() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Calories burned cannot be negative"
            );
        }

        if (metric.getWaterLiters() != null
                && metric.getWaterLiters() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Water intake cannot be negative"
            );
        }

        if (metric.getSleepHours() != null
                && (metric.getSleepHours() < 0
                || metric.getSleepHours() > 24)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Sleep hours must be between 0 and 24"
            );
        }

        if (metric.getEnergyLevel() != null
                && (metric.getEnergyLevel() < 1
                || metric.getEnergyLevel() > 10)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Energy level must be between 1 and 10"
            );
        }

        if (metric.getMood() != null
                && !List.of("Great", "Good", "Okay", "Low")
                .contains(metric.getMood())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mood must be Great, Good, Okay, or Low"
            );
        }
    }

    public DailyMetric getById(Long id) {

        User user = getCurrentUser();

        return dailyMetricRepository.findByIdAndUser(id, user)
                .orElseThrow(() ->
                        new RuntimeException("Daily Metric not found"));
    }

    public List<DailyMetric> getAllMetrics() {

        User user = getCurrentUser();

        return dailyMetricRepository.findByUser(user);
    }

    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }
}