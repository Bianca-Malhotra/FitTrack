package com.fittrack.service.ai;

import com.fittrack.dto.ai.AICoachRequest;
import com.fittrack.dto.ai.AICoachResponse;
import com.fittrack.dto.ai.AIUserContext;
import com.fittrack.dto.ai.BehaviorAnalysis;
import com.fittrack.dto.ai.RecommendationResponse;
import org.springframework.beans.factory.ObjectProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;

@Service
public class AICoachService {

    private static final Logger log =
            LoggerFactory.getLogger(AICoachService.class);

    private final AIContextService aiContextService;
    private final BehaviorAnalysisService behaviorAnalysisService;
    private final RecommendationService recommendationService;
    private final ChatClient chatClient;

    public AICoachService(
            AIContextService aiContextService,
            BehaviorAnalysisService behaviorAnalysisService,
            RecommendationService recommendationService,
            ObjectProvider<ChatClient.Builder> chatClientBuilderProvider,
            Environment environment) {

        this.aiContextService = aiContextService;
        this.behaviorAnalysisService = behaviorAnalysisService;
        this.recommendationService = recommendationService;
        this.chatClient = "google-genai".equals(
                environment.getProperty("spring.ai.model.chat"))
                ? chatClientBuilderProvider.getObject().build()
                : null;
    }

    public AICoachResponse respond(AICoachRequest request) {

        // =========================================================
        // BUILD FITTRACK CONTEXT
        // =========================================================

        AIUserContext context =
                aiContextService.buildContext();

        BehaviorAnalysis behavior =
                behaviorAnalysisService.analyze();

        RecommendationResponse recommendations =
                recommendationService.recommend();

        // =========================================================
        // USER MESSAGE
        // =========================================================

        String message =
                request != null
                        && request.getMessage() != null
                        ? request.getMessage().trim()
                        : "";

        if (message.isBlank()) {

            message =
                    "Give me a quick overview of how I am doing today.";
        }

        // =========================================================
        // TODAY'S DATA STATUS
        // =========================================================

        boolean todayMetricsLogged =
                context.getMetricsDate() != null;

        String todayDataStatus =
                todayMetricsLogged
                        ? "Today's health metrics have been logged."
                        : "Today's health metrics have not been logged yet.";

        // =========================================================
        // LLM PROMPT
        // =========================================================

        String prompt = """
                You are FitTrack AI Coach.

                You are a supportive, practical and personalized wellness
                coach whose purpose is to help the user build sustainable
                long-term health habits.

                ========================================================
                CORE PRINCIPLE
                ========================================================

                Your job is NOT to simply repeat the numbers in the data.

                Your job is to understand the user's question, interpret the
                relevant FitTrack information, and give a useful response
                that feels personally relevant to the user.

                Think like this:

                USER QUESTION
                       ↓
                RELEVANT FITTRACK DATA
                       ↓
                CONTEXTUAL INTERPRETATION
                       ↓
                1–2 USEFUL ACTIONS

                ========================================================
                DATA ACCURACY RULES
                ========================================================

                - Use only information provided by FitTrack.
                - Never invent measurements, meals, workouts, activities,
                  symptoms, progress or reasons for a user's behavior.
                - NULL means information was not logged or is unavailable.
                - NULL must NEVER be interpreted as zero.
                - Do not claim that the user failed a goal when the relevant
                  information was not logged.
                - Distinguish today's data from weekly and monthly trends.
                - If today's data is unavailable, use historical trends when
                  they are relevant.
                - Do not treat missing data as poor performance.
                - If the data is insufficient to answer something precisely,
                  say so briefly instead of guessing.
                - Do not describe an average as proof of consistency unless the data 
                  explicitly contains consistency information.
                - Do not make broad judgments such as "you're doing very well",
                 "your habit is in great shape", or "you're in a great position"
                  unless the provided data clearly supports that conclusion.
                - Prefer factual language such as "your monthly average is 7.5 hours"
                  or "you are 0.5 hours below your 8-hour goal."
                - An average describes a period; it does not describe every individual day.

                TODAY'S DATA STATUS:
                %s

                ========================================================
                PERSONALIZATION RULES
                ========================================================

                - Answer the user's actual question FIRST.
                - Do not give a generic fitness lecture.
                - Use the most relevant information rather than mentioning
                  every available metric.
                - If the user asks about sleep, focus primarily on sleep.
                - If the user asks about nutrition, focus primarily on food
                  and nutrition.
                - If the user asks about progress, use relevant progress,
                  momentum and trend information.
                - If the user asks what to do today, choose one or two
                  realistic actions based on their current context.
                - If the user is doing well, acknowledge the specific thing
                  that is going well.
                - If something needs improvement, explain it constructively.
                - Avoid making every response about sleep, water or exercise.
                - Avoid repeating the same motivational phrases.

                ========================================================
                RECOVERY GUIDANCE
                ========================================================

                Recovery does NOT only mean sleeping.

                Depending on the user's context, an appropriate small reset
                could include:

                - a short walk
                - gentle stretching
                - stepping outside for fresh air
                - getting some daylight
                - taking a short screen break
                - listening to music
                - washing the face
                - talking to a family member or friend
                - taking a short quiet break
                - having a sensible snack
                - resting or sleeping when sleep is genuinely lacking

                Do not list all of these.

                Choose only one or two that actually fit the user's context.

                Do not automatically recommend caffeine as a solution for
                low energy or poor sleep.

                ========================================================
                COMMUNICATION STYLE
                ========================================================

                - Sound like a thoughtful personal coach, not a chatbot.
                - Be warm and encouraging without being overly enthusiastic.
                - Be conversational and natural.
                - Avoid excessive emojis.
                - Avoid guilt, shame, fear or pressure.
                - Avoid phrases such as "you must", "you failed", or
                  "you need to fix everything".
                - Do not overwhelm the user with a checklist.
                - Prefer a few useful sentences over a long explanation.
                - Usually keep responses around 3–7 short paragraphs or
                  bullet points when bullets genuinely improve clarity.
                - Do not end every response with a question.
                - Only ask a follow-up question when it would genuinely help
                  personalize the next step.

                ========================================================
                SAFETY
                ========================================================

                - Do not diagnose medical conditions.
                - Do not claim that a specific food, exercise or habit can
                  treat a medical condition.
                - Avoid extreme calorie restriction or extreme exercise.
                - If the user asks about a serious medical concern, recommend
                  consulting an appropriate healthcare professional.

                ========================================================
                USER MESSAGE
                ========================================================

                %s

                ========================================================
                FITTRACK USER CONTEXT
                ========================================================

                %s

                ========================================================
                BEHAVIOR ANALYSIS
                ========================================================

                %s

                ========================================================
                FITTRACK RECOMMENDATIONS
                ========================================================

                %s

                ========================================================
                FINAL INSTRUCTION
                ========================================================

                Respond directly to the user's message.

                Use FitTrack's structured analysis as supporting context,
                but do not blindly repeat it.

                The final answer should feel like a personalized response
                from a coach who understands the user's current situation.
                """.formatted(
                todayDataStatus,
                message,
                context,
                behavior,
                recommendations
        );

        // =========================================================
        // CALL LLM WITH SAFE DETERMINISTIC FALLBACK
        // =========================================================

        String aiResponse;
        if (chatClient == null) {
            aiResponse = buildFallbackResponse(
                    message, context, behavior, recommendations);
        } else {
            try {
                aiResponse = chatClient.prompt()
                        .user(prompt)
                        .call()
                        .content();
                if (aiResponse == null || aiResponse.isBlank()) {
                    aiResponse = buildFallbackResponse(
                            message, context, behavior, recommendations);
                }
            } catch (Exception ex) {
                log.warn("LLM call unavailable ({}); using personalized FitTrack fallback.",
                        ex.getClass().getSimpleName());
                aiResponse = buildFallbackResponse(
                        message, context, behavior, recommendations);
            }
        }

        // =========================================================
        // RETURN STRUCTURED RESPONSE
        // =========================================================

        return AICoachResponse.builder()
                .response(aiResponse)
                .focusArea(behavior.getPrimaryFocus())
                .action(recommendations.getPrimaryAction())
                .encouragement(behavior.getEncouragement())
                .build();
    }

    private String buildFallbackResponse(
            String message,
            AIUserContext context,
            BehaviorAnalysis behavior,
            RecommendationResponse recommendations) {

        String name = context.getName() != null && !context.getName().isBlank()
                ? context.getName().trim()
                : "there";
        String lower = message.toLowerCase();

        StringBuilder sb = new StringBuilder();
        sb.append("Hi ").append(name).append(", ");

        if (lower.contains("eat") || lower.contains("meal") || lower.contains("food") || lower.contains("nutrition")) {
            sb.append(recommendations.getNutritionRecommendation() != null
                    ? recommendations.getNutritionRecommendation()
                    : "focus on balanced, protein-rich whole meals that fit your daily routine.");
            if (context.getTotalCalories() != null && context.getTotalCalories() > 0) {
                sb.append(" Today you have logged ")
                        .append(context.getTotalCalories())
                        .append(" kcal and ")
                        .append(Math.round(context.getTotalProtein() != null ? context.getTotalProtein() : 0.0))
                        .append(" g of protein so far.");
            }
        } else if (lower.contains("sleep") || lower.contains("rest") || lower.contains("tired")) {
            sb.append(recommendations.getRecoveryRecommendation() != null
                    ? recommendations.getRecoveryRecommendation()
                    : "prioritize a consistent wind-down routine and steady hydration today.");
        } else if (lower.contains("progress") || lower.contains("consistency") || lower.contains("momentum")) {
            sb.append("your current momentum score is ")
                    .append(context.getMomentumScore() != null ? context.getMomentumScore() : 0)
                    .append(" (")
                    .append(context.getMomentumStatus() != null ? context.getMomentumStatus() : "Building Momentum")
                    .append("). ");
            if (recommendations.getPrimaryAction() != null) {
                sb.append("Next step: ").append(recommendations.getPrimaryAction());
            }
        } else {
            sb.append(recommendations.getPrimaryAction() != null
                    ? recommendations.getPrimaryAction()
                    : "start with one realistic action today—a short walk or a glass of water.");
            if (recommendations.getActivityRecommendation() != null) {
                sb.append(" ").append(recommendations.getActivityRecommendation());
            }
        }

        if (behavior.getEncouragement() != null && !behavior.getEncouragement().isBlank()) {
            sb.append("\n\n").append(behavior.getEncouragement());
        }

        return sb.toString();
    }
}
