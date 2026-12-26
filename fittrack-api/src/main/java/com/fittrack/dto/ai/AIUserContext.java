package com.fittrack.dto.ai;

import lombok.*;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AIUserContext {

    // =========================
    // USER PROFILE
    // =========================

    private String name;
    private Integer age;
    private Double height;
    private Double weight;
    private Double targetWeight;
    private String fitnessGoal;


    // =========================
    // PERSONAL GOALS
    // =========================

    private Integer dailyStepGoal;
    private Double dailyWaterGoal;
    private Double dailySleepGoal;
    private Boolean dailyWorkoutGoal;


    // =========================
    // TODAY'S ACTIVITY
    // =========================

    private LocalDate metricsDate;
    private Integer steps;
    private Integer caloriesConsumed;
    private Integer caloriesBurned;
    private Double waterLiters;
    private Double sleepHours;
    private Boolean workoutCompleted;
    private String mood;
    private Integer energyLevel;


    // =========================
    // TODAY'S NUTRITION
    // =========================

    private Integer totalCalories;
    private Double totalProtein;
    private Double totalCarbs;
    private Double totalFat;
    private Double totalFiber;


    // =========================
    // BEHAVIOR & PROGRESS
    // =========================

    private Integer momentumScore;
    private String momentumStatus;

    private Double weeklyAverageSteps;
    private Double weeklyAverageSleep;
    private Double weeklyAverageWater;
    private Integer weeklyScore;
    private String foodPreference;
    private Double monthlyAverageSteps;
    private Double monthlyAverageSleep;
    private Double monthlyAverageWater;
    private Integer monthlyScore;
}