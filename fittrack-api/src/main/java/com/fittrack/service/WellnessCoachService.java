package com.fittrack.service;

import com.fittrack.dto.MonthlyInsightResponse;
import com.fittrack.dto.WellnessAdviceResponse;
import com.fittrack.dto.WeeklyInsightResponse;
import com.fittrack.entity.User;
import com.fittrack.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class WellnessCoachService {

    private final WeeklyInsightService weeklyInsightService;
    private final MonthlyInsightService monthlyInsightService;
    private final UserRepository userRepository;

    public WellnessCoachService(
            WeeklyInsightService weeklyInsightService,
            MonthlyInsightService monthlyInsightService,
            UserRepository userRepository) {

        this.weeklyInsightService = weeklyInsightService;
        this.monthlyInsightService = monthlyInsightService;
        this.userRepository = userRepository;
    }

    public WellnessAdviceResponse getAdvice() {

        // Ensure a valid authenticated user exists
        getCurrentUser();

        WeeklyInsightResponse weekly =
                weeklyInsightService.getWeeklyInsights();

        MonthlyInsightResponse monthly =
                monthlyInsightService.getMonthlyInsights();

        int score =
                (weekly.getWeeklyScore()
                        + monthly.getMonthlyScore()) / 2;

        String priority;
        String nutritionTip;
        String fitnessTip;

        if (weekly.getAverageWater() < 2.5) {

            priority = "Increase water intake by 500ml today.";
            nutritionTip = "Eat fruits with high water content.";
            fitnessTip = "Stay hydrated before and after workouts.";

        } else if (weekly.getAverageSleep() < 7) {

            priority = "Improve your sleep schedule.";
            nutritionTip = "Avoid caffeine before bedtime.";
            fitnessTip = "Choose light evening exercise.";

        } else if (weekly.getAverageSteps() < 8000) {

            priority = "Increase your daily activity.";
            nutritionTip = "Maintain balanced meals to fuel activity.";
            fitnessTip = "Take a 20-minute brisk walk today.";

        } else {

            priority = "Maintain your healthy routine.";
            nutritionTip =
                    "Continue eating protein-rich balanced meals.";
            fitnessTip =
                    "Challenge yourself with progressive workouts.";
        }

        String motivation =
                score >= 80
                        ? "Excellent work! Your consistency is building long-term health."
                        : score >= 60
                        ? "Good progress. Small improvements every day lead to lasting results."
                        : "Focus on one habit at a time. Consistency beats perfection.";

        return WellnessAdviceResponse.builder()
                .overallHealthScore(score)
                .priority(priority)
                .motivation(motivation)
                .nutritionTip(nutritionTip)
                .fitnessTip(fitnessTip)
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