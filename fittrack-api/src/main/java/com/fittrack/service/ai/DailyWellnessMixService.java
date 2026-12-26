package com.fittrack.service.ai;

import com.fittrack.dto.ai.AIUserContext;
import com.fittrack.dto.ai.BehaviorAnalysis;
import com.fittrack.dto.ai.DailyWellnessMix;
import com.fittrack.dto.ai.RecommendationResponse;
import org.springframework.stereotype.Service;

@Service
public class DailyWellnessMixService {

    private final AIContextService aiContextService;
    private final BehaviorAnalysisService behaviorAnalysisService;
    private final RecommendationService recommendationService;

    public DailyWellnessMixService(
            AIContextService aiContextService,
            BehaviorAnalysisService behaviorAnalysisService,
            RecommendationService recommendationService) {

        this.aiContextService = aiContextService;
        this.behaviorAnalysisService = behaviorAnalysisService;
        this.recommendationService = recommendationService;
    }

    public DailyWellnessMix buildDailyMix() {

        AIUserContext context =
                aiContextService.buildContext();

        BehaviorAnalysis behavior =
                behaviorAnalysisService.analyze();

        RecommendationResponse recommendations =
                recommendationService.recommend();

        String dailyFocus =
                behavior.getPrimaryFocus();

        String microWin;

        // =========================================================
        // RECOVERY MICRO-WIN
        // =========================================================

        if ("Recovery".equalsIgnoreCase(dailyFocus)) {

            microWin =
                    "Have one balanced meal, hydrate well, "
                    + "and give yourself permission to keep today's activity light.";

        }

        // =========================================================
        // OTHER MICRO-WINS
        // =========================================================

        else if (behavior.getOpportunities() != null
                && !behavior.getOpportunities().isEmpty()) {

            microWin =
                    behavior.getOpportunities().get(0);

        } else {

            microWin =
                    "Complete one small action that supports your goal today.";
        }

        // =========================================================
        // MOMENTUM MESSAGE
        // =========================================================

        String momentumMessage;

        if (context.getMomentumScore() == null) {

            momentumMessage =
                    "Start with one small action today.";

        } else if (context.getMomentumScore() >= 70) {

            momentumMessage =
                    "Your momentum is strong. Keep building on it.";

        } else if (context.getMomentumScore() >= 40) {

            momentumMessage =
                    "You're building momentum. One small win can move the day forward.";

        } else {

            momentumMessage =
                    "Your momentum can be rebuilt. Start small and keep it realistic.";
        }

        return DailyWellnessMix.builder()
                .title("Your Daily Wellness Mix")
                .dailyFocus(dailyFocus)
                .microWin(microWin)
                .activityInsight(
                        recommendations.getActivityRecommendation()
                )
                .nutritionInsight(
                        recommendations.getNutritionRecommendation()
                )
                .recoveryInsight(
                        recommendations.getRecoveryRecommendation()
                )
                .momentumMessage(momentumMessage)
                .encouragement(
                        behavior.getEncouragement()
                )
                .build();
    }
}