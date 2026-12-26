package com.fittrack.service;

import com.fittrack.dto.NutritionSummaryResponse;
import com.fittrack.entity.Meal;
import com.fittrack.entity.User;
import com.fittrack.repository.MealRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

@Service
public class NutritionService {

    private final MealRepository mealRepository;
    private final UserRepository userRepository;

    public NutritionService(
            MealRepository mealRepository,
            UserRepository userRepository) {

        this.mealRepository = mealRepository;
        this.userRepository = userRepository;
    }

    public NutritionSummaryResponse getTodaySummary() {

        User user = getCurrentUser();

        List<Meal> meals =
                mealRepository.findByUserAndMealDate(
                        user,
                        LocalDate.now()
                );

        int calories = meals.stream()
                .map(Meal::getCalories)
                .filter(Objects::nonNull)
                .mapToInt(Integer::intValue)
                .sum();

        double protein = meals.stream()
                .map(Meal::getProtein)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .sum();

        double carbs = meals.stream()
                .map(Meal::getCarbs)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .sum();

        double fat = meals.stream()
                .map(Meal::getFat)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .sum();

        double fiber = meals.stream()
                .map(Meal::getFiber)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .sum();

        return NutritionSummaryResponse.builder()
                .totalCalories(calories)
                .totalProtein(protein)
                .totalCarbs(carbs)
                .totalFat(fat)
                .totalFiber(fiber)
                .build();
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