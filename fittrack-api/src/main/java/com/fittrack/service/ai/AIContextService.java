package com.fittrack.service.ai;

import com.fittrack.dto.NutritionSummaryResponse;
import com.fittrack.dto.WeeklyInsightResponse;
import com.fittrack.dto.MonthlyInsightResponse;
import com.fittrack.dto.MomentumResponse;
import com.fittrack.dto.ai.AIUserContext;
import com.fittrack.entity.DailyMetric;
import com.fittrack.entity.Goal;
import com.fittrack.entity.Profile;
import com.fittrack.service.DailyMetricService;
import com.fittrack.service.GoalService;
import com.fittrack.service.MonthlyInsightService;
import com.fittrack.service.MomentumService;
import com.fittrack.service.NutritionService;
import com.fittrack.service.ProfileService;
import com.fittrack.service.WeeklyInsightService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Service
public class AIContextService {

    private final ProfileService profileService;
    private final GoalService goalService;
    private final DailyMetricService dailyMetricService;
    private final NutritionService nutritionService;
    private final WeeklyInsightService weeklyInsightService;
    private final MonthlyInsightService monthlyInsightService;
    private final MomentumService momentumService;

    public AIContextService(
            ProfileService profileService,
            GoalService goalService,
            DailyMetricService dailyMetricService,
            NutritionService nutritionService,
            WeeklyInsightService weeklyInsightService,
            MonthlyInsightService monthlyInsightService,
            MomentumService momentumService
    ) {
        this.profileService = profileService;
        this.goalService = goalService;
        this.dailyMetricService = dailyMetricService;
        this.nutritionService = nutritionService;
        this.weeklyInsightService = weeklyInsightService;
        this.monthlyInsightService = monthlyInsightService;
        this.momentumService = momentumService;
    }

    public AIUserContext buildContext() {

        // =========================
        // PROFILE
        // =========================

        List<Profile> profiles = profileService.getAllProfiles();

        Profile profile = profiles.isEmpty()
                ? null
                : profiles.get(0);


        // =========================
        // GOALS
        // =========================

        List<Goal> goals = goalService.getAllGoals();

        Goal goal = goals.isEmpty()
                ? null
                : goals.get(0);


        // =========================
        // TODAY'S METRICS
        // =========================

        List<DailyMetric> metrics =
                dailyMetricService.getAllMetrics();

        LocalDate today = LocalDate.now();

        DailyMetric todayMetric = metrics.stream()
                .filter(metric ->
                        metric.getDate() != null
                                && metric.getDate().equals(today)
                )
                .max(Comparator.comparing(DailyMetric::getId))
                .orElse(null);


        // =========================
        // NUTRITION
        // =========================

        NutritionSummaryResponse nutrition =
                nutritionService.getTodaySummary();


        // =========================
        // WEEKLY INSIGHTS
        // =========================

        WeeklyInsightResponse weekly =
                weeklyInsightService.getWeeklyInsights();


        // =========================
        // MONTHLY INSIGHTS
        // =========================

        MonthlyInsightResponse monthly =
                monthlyInsightService.getMonthlyInsights();


        // =========================
        // MOMENTUM
        // =========================

        MomentumResponse momentum =
                momentumService.getMomentum();


        // =========================
        // BUILD AI CONTEXT
        // =========================

        return AIUserContext.builder()

                // =========================
                // PROFILE
                // =========================

                .name(profile != null
                        ? profile.getName()
                        : null)

                .age(profile != null
                        ? profile.getAge()
                        : null)

                .height(profile != null
                        ? profile.getHeight()
                        : null)

                .weight(profile != null
                        ? profile.getWeight()
                        : null)

                .targetWeight(profile != null
                        ? profile.getTargetWeight()
                        : null)

                .fitnessGoal(profile != null
                        ? profile.getFitnessGoal()
                        : null)

                .foodPreference(profile != null
                        ? profile.getFoodPreference()
                        : null)


                // =========================
                // GOALS
                // =========================

                .dailyStepGoal(goal != null
                        ? goal.getDailyStepGoal()
                        : null)

                .dailyWaterGoal(goal != null
                        ? goal.getDailyWaterGoal()
                        : null)

                .dailySleepGoal(goal != null
                        ? goal.getDailySleepGoal()
                        : null)

                .dailyWorkoutGoal(goal != null
                        ? goal.getDailyWorkoutGoal()
                        : null)


                // =========================
                // TODAY'S METRICS
                // =========================
                //
                // IMPORTANT:
                // If today's metric record does not exist,
                // keep today's values NULL.
                //
                // NULL = not logged
                // 0    = actually recorded as zero
                //

                .metricsDate(todayMetric != null
                        ? todayMetric.getDate()
                        : null)

                .steps(todayMetric != null
                        ? todayMetric.getSteps()
                        : null)

                .caloriesConsumed(todayMetric != null
                        ? todayMetric.getCaloriesConsumed()
                        : null)

                .caloriesBurned(todayMetric != null
                        ? todayMetric.getCaloriesBurned()
                        : null)

                .waterLiters(todayMetric != null
                        ? todayMetric.getWaterLiters()
                        : null)

                .sleepHours(todayMetric != null
                        ? todayMetric.getSleepHours()
                        : null)

                .workoutCompleted(todayMetric != null
                        ? todayMetric.getWorkoutCompleted()
                        : null)

                .mood(todayMetric != null
                        ? todayMetric.getMood()
                        : null)

                .energyLevel(todayMetric != null
                        ? todayMetric.getEnergyLevel()
                        : null)


                // =========================
                // NUTRITION
                // =========================

                .totalCalories(nutrition != null
                        ? nutrition.getTotalCalories()
                        : 0)

                .totalProtein(nutrition != null
                        ? nutrition.getTotalProtein()
                        : 0.0)

                .totalCarbs(nutrition != null
                        ? nutrition.getTotalCarbs()
                        : 0.0)

                .totalFat(nutrition != null
                        ? nutrition.getTotalFat()
                        : 0.0)

                .totalFiber(nutrition != null
                        ? nutrition.getTotalFiber()
                        : 0.0)


                // =========================
                // MOMENTUM
                // =========================

                .momentumScore(momentum != null
                        ? momentum.getMomentumScore()
                        : 0)

                .momentumStatus(momentum != null
                        ? momentum.getOverallStatus()
                        : null)


                // =========================
                // WEEKLY
                // =========================

                .weeklyAverageSteps(weekly != null
                        ? weekly.getAverageSteps()
                        : 0.0)

                .weeklyAverageSleep(weekly != null
                        ? weekly.getAverageSleep()
                        : 0.0)

                .weeklyAverageWater(weekly != null
                        ? weekly.getAverageWater()
                        : 0.0)

                .weeklyScore(weekly != null
                        ? weekly.getWeeklyScore()
                        : 0)


                // =========================
                // MONTHLY
                // =========================

                .monthlyAverageSteps(monthly != null
                        ? monthly.getAverageSteps()
                        : 0.0)

                .monthlyAverageSleep(monthly != null
                        ? monthly.getAverageSleep()
                        : 0.0)

                .monthlyAverageWater(monthly != null
                        ? monthly.getAverageWater()
                        : 0.0)

                .monthlyScore(monthly != null
                        ? monthly.getMonthlyScore()
                        : 0)

                .build();
    }
}