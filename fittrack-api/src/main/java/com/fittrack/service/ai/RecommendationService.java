package com.fittrack.service.ai;

import com.fittrack.dto.ai.AIUserContext;
import com.fittrack.dto.ai.BehaviorAnalysis;
import com.fittrack.dto.ai.RecommendationResponse;
import org.springframework.stereotype.Service;

@Service
public class RecommendationService {

    private final AIContextService aiContextService;
    private final BehaviorAnalysisService behaviorAnalysisService;

    public RecommendationService(
            AIContextService aiContextService,
            BehaviorAnalysisService behaviorAnalysisService) {

        this.aiContextService = aiContextService;
        this.behaviorAnalysisService = behaviorAnalysisService;
    }

    public RecommendationResponse recommend() {

        AIUserContext context =
                aiContextService.buildContext();

        BehaviorAnalysis behavior =
                behaviorAnalysisService.analyze();

        String primaryAction;
        String activityRecommendation;
        String nutritionRecommendation;
        String recoveryRecommendation;
        String motivationalMessage;
        String priority;

        // =========================================================
        // RECOVERY
        // =========================================================

        if ("Recovery".equalsIgnoreCase(
                behavior.getPrimaryFocus())) {

            primaryAction =
                    buildRecoveryAction(context);

            activityRecommendation =
                    "Choose light movement only if it feels comfortable, such as a short walk or a few minutes of stretching.";

            nutritionRecommendation =
                    "Choose a simple balanced meal with a protein source, carbohydrates, and foods you normally enjoy.";

            recoveryRecommendation =
                    buildRecoveryRecommendation(context);

            priority = "RECOVERY";

            motivationalMessage =
                    "You do not need to push harder every day. A small reset can still move you forward.";

        }

        // =========================================================
        // DAILY MOVEMENT
        // =========================================================

        else if ("Daily movement".equalsIgnoreCase(
                behavior.getPrimaryFocus())) {

            int steps = context.getSteps();

            int goal = context.getDailyStepGoal();

            int remaining =
                    Math.max(goal - steps, 0);

            primaryAction =
                    "Take a short walk and work toward your remaining "
                    + remaining
                    + " steps.";

            activityRecommendation =
                    "Break movement into smaller walks instead of waiting for one long workout.";

            nutritionRecommendation =
                    "Keep meals balanced and include a reliable protein source.";

            recoveryRecommendation =
                    "Take short breaks between long periods of sitting and keep your normal sleep routine.";

            priority = "ACTIVITY";

            motivationalMessage =
                    "You do not need one huge workout. Small amounts of movement throughout the day count.";

        }

        // =========================================================
        // WORKOUT CONSISTENCY
        // =========================================================

        else if ("Workout consistency".equalsIgnoreCase(
                behavior.getPrimaryFocus())) {

            primaryAction =
                    "Complete a realistic workout or short movement session today.";

            activityRecommendation =
                    "If you are short on time, choose a shorter session rather than skipping movement completely.";

            nutritionRecommendation =
                    "Include a protein-rich food in your meals to support your routine.";

            recoveryRecommendation =
                    "Give yourself enough time to rest and recover after activity.";

            priority = "WORKOUT";

            motivationalMessage =
                    "Consistency matters more than having a perfect workout every day.";

        }

        // =========================================================
        // HYDRATION
        // =========================================================

        else if ("Hydration".equalsIgnoreCase(
                behavior.getPrimaryFocus())) {

            double water = context.getWaterLiters();

            double goal = context.getDailyWaterGoal();

            double remaining =
                    Math.max(goal - water, 0.0);

            primaryAction =
                    String.format(
                            "Drink approximately %.1f L more water today.",
                            remaining
                    );

            activityRecommendation =
                    "Continue your normal activity and keep water accessible during the day.";

            nutritionRecommendation =
                    "Include naturally hydrating foods such as fruits, vegetables, curd, or soups.";

            recoveryRecommendation =
                    "Stay hydrated and maintain your normal sleep routine.";

            priority = "HYDRATION";

            motivationalMessage =
                    "One small hydration habit is enough to move this part of your day forward.";

        }

        // =========================================================
        // DEFAULT / NO CURRENT DATA
        // =========================================================

        else {

            primaryAction =
                    buildDefaultAction(context);

            activityRecommendation =
                    "Start with a small amount of movement that fits naturally into your day.";

            nutritionRecommendation =
                    "When you eat, aim for a balanced meal with protein, carbohydrates, and some fiber.";

            recoveryRecommendation =
                    "Take a short break when you need one and maintain your normal sleep and hydration routine.";

            priority = "MAINTENANCE";

            motivationalMessage =
                    "You do not need to do everything at once. One realistic action is enough to keep your routine moving.";
        }

        return RecommendationResponse.builder()
                .primaryAction(primaryAction)
                .activityRecommendation(activityRecommendation)
                .nutritionRecommendation(nutritionRecommendation)
                .recoveryRecommendation(recoveryRecommendation)
                .motivationalMessage(motivationalMessage)
                .priority(priority)
                .build();
    }

    // =============================================================
    // RECOVERY ACTION
    // =============================================================

    private String buildRecoveryAction(
            AIUserContext context) {

        boolean poorSleep =
                context.getSleepHours() != null
                        && context.getDailySleepGoal() != null
                        && context.getSleepHours()
                        < context.getDailySleepGoal();

        boolean lowEnergy =
                context.getEnergyLevel() != null
                        && context.getEnergyLevel() <= 4;

        boolean tiredMood =
                context.getMood() != null
                        && context.getMood()
                        .equalsIgnoreCase("Tired");

        /*
         * Sleep deprivation is the clearest reason to prioritize
         * rest. We should not automatically recommend caffeine.
         */
        if (poorSleep) {

            return "Keep today lighter and give yourself a chance to recover. "
                    + "If possible, take a short rest break and aim for an earlier bedtime tonight.";
        }

        if (lowEnergy || tiredMood) {

            return "Take a small reset break today. "
                    + "Try stepping outside for some fresh air, stretching for a few minutes, "
                    + "or taking a short screen break.";
        }

        return "Give yourself a small reset today. "
                + "A short walk, some stretching, fresh air, music, or a few quiet minutes can help.";
    }

    // =============================================================
    // RECOVERY SUPPORT
    // =============================================================

    private String buildRecoveryRecommendation(
            AIUserContext context) {

        boolean poorSleep =
                context.getSleepHours() != null
                        && context.getDailySleepGoal() != null
                        && context.getSleepHours()
                        < context.getDailySleepGoal();

        boolean lowEnergy =
                context.getEnergyLevel() != null
                        && context.getEnergyLevel() <= 4;

        if (poorSleep && lowEnergy) {

            return "Keep the rest of the day manageable, stay hydrated, "
                    + "eat normally, and prioritize getting enough sleep tonight.";

        }

        if (poorSleep) {

            return "Keep activity manageable today and prioritize a consistent sleep routine tonight.";

        }

        if (lowEnergy) {

            return "Take short breaks, stay hydrated, and choose lighter activity until your energy improves.";

        }

        return "Use small everyday recovery habits such as fresh air, stretching, a screen break, music, or quiet time.";
    }

    // =============================================================
    // DEFAULT ACTION
    // =============================================================

    private String buildDefaultAction(
            AIUserContext context) {

        /*
         * No daily metric is available.
         * Do NOT pretend the user is behind.
         */

        if (context.getMomentumScore() != null
                && context.getMomentumScore() >= 70) {

            return "Keep your positive momentum going with one small action today.";
        }

        return "Start by logging one part of your day, then build from there.";
    }
}