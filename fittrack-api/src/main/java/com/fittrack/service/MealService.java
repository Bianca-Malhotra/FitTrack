package com.fittrack.service;

import com.fittrack.entity.Meal;
import com.fittrack.entity.User;
import com.fittrack.repository.MealRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class MealService {

    private final MealRepository mealRepository;
    private final UserRepository userRepository;

    public MealService(
            MealRepository mealRepository,
            UserRepository userRepository) {

        this.mealRepository = mealRepository;
        this.userRepository = userRepository;
    }

    public Meal save(Meal meal) {

        if (meal.getMealDate() == null) {
            meal.setMealDate(LocalDate.now());
        }

        User user = getCurrentUser();
        meal.setUser(user);

        return mealRepository.save(meal);
    }

    public Meal getById(Long id) {

        User user = getCurrentUser();

        return mealRepository.findByIdAndUser(id, user)
                .orElseThrow(() ->
                        new RuntimeException("Meal not found"));
    }

    public List<Meal> getAllMeals() {

        User user = getCurrentUser();

        return mealRepository.findByUser(user);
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