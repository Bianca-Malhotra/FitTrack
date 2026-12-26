package com.fittrack.controller.ai;

import com.fittrack.dto.ai.AICoachRequest;
import com.fittrack.dto.ai.AICoachResponse;
import com.fittrack.dto.ai.AIUserContext;
import com.fittrack.dto.ai.BehaviorAnalysis;
import com.fittrack.dto.ai.DailyWellnessMix;
import com.fittrack.dto.ai.RecommendationResponse;

import com.fittrack.service.ai.AICoachService;
import com.fittrack.service.ai.AIContextService;
import com.fittrack.service.ai.BehaviorAnalysisService;
import com.fittrack.service.ai.DailyWellnessMixService;
import com.fittrack.service.ai.RecommendationService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AIContextController {

    private final AIContextService aiContextService;
    private final BehaviorAnalysisService behaviorAnalysisService;
    private final RecommendationService recommendationService;
    private final AICoachService aiCoachService;
    private final DailyWellnessMixService dailyWellnessMixService;

    public AIContextController(
            AIContextService aiContextService,
            BehaviorAnalysisService behaviorAnalysisService,
            RecommendationService recommendationService,
            AICoachService aiCoachService,
            DailyWellnessMixService dailyWellnessMixService
    ) {
        this.aiContextService = aiContextService;
        this.behaviorAnalysisService = behaviorAnalysisService;
        this.recommendationService = recommendationService;
        this.aiCoachService = aiCoachService;
        this.dailyWellnessMixService = dailyWellnessMixService;
    }

    @GetMapping("/context")
    public AIUserContext getContext() {
        return aiContextService.buildContext();
    }

    @GetMapping("/behavior")
    public BehaviorAnalysis getBehaviorAnalysis() {
        return behaviorAnalysisService.analyze();
    }

    @GetMapping("/recommendations")
    public RecommendationResponse getRecommendations() {
        return recommendationService.recommend();
    }

    @PostMapping("/coach")
    public AICoachResponse coach(
            @RequestBody AICoachRequest request
    ) {
        return aiCoachService.respond(request);
    }

    @GetMapping("/daily-mix")
    public DailyWellnessMix getDailyWellnessMix() {
        return dailyWellnessMixService.buildDailyMix();
    }

}