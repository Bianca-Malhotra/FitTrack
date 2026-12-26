package com.fittrack.service.ai;

import com.fittrack.dto.ai.AIUserContext;
import com.fittrack.dto.ai.BehaviorAnalysis;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class BehaviorAnalysisService {

    private final AIContextService aiContextService;

    public BehaviorAnalysisService(AIContextService aiContextService) {
        this.aiContextService = aiContextService;
    }

    public BehaviorAnalysis analyze() {

        AIUserContext context = aiContextService.buildContext();

        List<String> strengths = new ArrayList<>();
        List<String> improvementAreas = new ArrayList<>();
        List<String> opportunities = new ArrayList<>();

        int completedGoals = 0;
        int availableGoals = 0;

        // =========================================================
        // STEP ANALYSIS
        // =========================================================

        if (context.getDailyStepGoal() != null
                && context.getDailyStepGoal() > 0
                && context.getSteps() != null) {

            availableGoals++;

            int steps = context.getSteps();

            if (steps >= context.getDailyStepGoal()) {

                completedGoals++;

                strengths.add(
                        "You reached your daily step goal."
                );

            } else {

                improvementAreas.add("Daily movement");

                int remaining =
                        context.getDailyStepGoal() - steps;

                if (remaining > 0) {

                    opportunities.add(
                            remaining
                            + " more steps would complete today's step goal."
                    );
                }
            }
        }

        // =========================================================
        // WATER ANALYSIS
        // =========================================================

        if (context.getDailyWaterGoal() != null
                && context.getDailyWaterGoal() > 0
                && context.getWaterLiters() != null) {

            availableGoals++;

            double water = context.getWaterLiters();

            if (water >= context.getDailyWaterGoal()) {

                completedGoals++;

                strengths.add(
                        "You reached your hydration goal."
                );

            } else {

                improvementAreas.add("Hydration");

                double remaining =
                        context.getDailyWaterGoal() - water;

                if (remaining > 0) {

                    opportunities.add(
                            String.format(
                                    "%.1f L more water would complete today's hydration goal.",
                                    remaining
                            )
                    );
                }
            }
        }

        // =========================================================
        // SLEEP ANALYSIS
        // =========================================================

        if (context.getDailySleepGoal() != null
                && context.getDailySleepGoal() > 0
                && context.getSleepHours() != null) {

            availableGoals++;

            double sleep = context.getSleepHours();

            if (sleep >= context.getDailySleepGoal()) {

                completedGoals++;

                strengths.add(
                        "You met your sleep goal."
                );

            } else {

                improvementAreas.add("Sleep");

                opportunities.add(
                        "Focus on maintaining a consistent sleep routine."
                );
            }
        }

        // =========================================================
        // WORKOUT ANALYSIS
        // =========================================================

        if (context.getDailyWorkoutGoal() != null
                && context.getDailyWorkoutGoal()
                && context.getWorkoutCompleted() != null) {

            availableGoals++;

            if (context.getWorkoutCompleted()) {

                completedGoals++;

                strengths.add(
                        "You completed today's workout."
                );

            } else {

                improvementAreas.add(
                        "Workout consistency"
                );

                opportunities.add(
                        "A short workout or light movement session can still make today count."
                );
            }
        }

        // =========================================================
        // ENERGY / MOOD
        // =========================================================

        if (context.getEnergyLevel() != null) {

            if (context.getEnergyLevel() >= 8) {

                strengths.add(
                        "Your current energy level is strong."
                );

            } else if (context.getEnergyLevel() <= 4) {

                improvementAreas.add(
                        "Energy management"
                );

                opportunities.add(
                        "Consider a lighter activity or a small recovery break."
                );
            }
        }

        // =========================================================
        // MOMENTUM
        // =========================================================

        if (context.getMomentumScore() != null) {

            if (context.getMomentumScore() >= 70) {

                strengths.add(
                        "Your overall momentum is positive."
                );

            } else if (context.getMomentumScore() < 40) {

                improvementAreas.add(
                        "Overall consistency"
                );

                opportunities.add(
                        "Focus on one small achievable action instead of trying to fix everything at once."
                );
            }
        }

        // =========================================================
        // PRIMARY FOCUS
        // =========================================================

        boolean lowEnergy =
                context.getEnergyLevel() != null
                        && context.getEnergyLevel() <= 4;

        boolean poorSleep =
                context.getSleepHours() != null
                        && context.getDailySleepGoal() != null
                        && context.getSleepHours()
                        < context.getDailySleepGoal();

        boolean tiredMood =
                context.getMood() != null
                        && context.getMood()
                        .equalsIgnoreCase("Tired");

        boolean poorRecovery =
                lowEnergy
                        || poorSleep
                        || tiredMood;

        String primaryFocus;

        if (poorRecovery) {

            primaryFocus = "Recovery";

        } else if (context.getDailyStepGoal() != null
                && context.getSteps() != null
                && context.getSteps()
                < context.getDailyStepGoal()) {

            primaryFocus = "Daily movement";

        } else if (context.getDailyWorkoutGoal() != null
                && context.getDailyWorkoutGoal()
                && context.getWorkoutCompleted() != null
                && !context.getWorkoutCompleted()) {

            primaryFocus = "Workout consistency";

        } else if (context.getDailyWaterGoal() != null
                && context.getWaterLiters() != null
                && context.getWaterLiters()
                < context.getDailyWaterGoal()) {

            primaryFocus = "Hydration";

        } else {

            primaryFocus = "Maintain your current routine";
        }

        // =========================================================
        // GOAL COMPLETION
        // =========================================================

        int goalCompletionPercentage =
                availableGoals == 0
                        ? 0
                        : (int) Math.round(
                                (completedGoals * 100.0)
                                        / availableGoals
                        );

        // =========================================================
        // ENCOURAGEMENT
        // =========================================================

        String encouragement;

        if (availableGoals == 0) {

            encouragement =
                    "Start with one small action today. You don't need to do everything at once.";

        } else if (goalCompletionPercentage >= 75) {

            encouragement =
                    "You're building strong consistency. Keep going.";

        } else if (goalCompletionPercentage >= 50) {

            encouragement =
                    "You're making progress. Focus on one more small win today.";

        } else {

            encouragement =
                    "Don't try to fix everything at once. One realistic action is enough to move forward.";
        }

        return BehaviorAnalysis.builder()
                .strengths(strengths)
                .improvementAreas(improvementAreas)
                .opportunities(opportunities)
                .primaryFocus(primaryFocus)
                .encouragement(encouragement)
                .goalCompletionPercentage(
                        goalCompletionPercentage
                )
                .build();
    }
}