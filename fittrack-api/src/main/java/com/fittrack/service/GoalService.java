package com.fittrack.service;

import com.fittrack.entity.Goal;
import com.fittrack.entity.User;
import com.fittrack.repository.GoalRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GoalService {

    private final GoalRepository goalRepository;
    private final UserRepository userRepository;

    public GoalService(
            GoalRepository goalRepository,
            UserRepository userRepository) {

        this.goalRepository = goalRepository;
        this.userRepository = userRepository;
    }

    public Goal save(Goal goal) {

        User user = getCurrentUser();

        Goal existingGoal = goalRepository
                .findByUser(user)
                .stream()
                .findFirst()
                .orElse(null);

        if (existingGoal != null) {
            existingGoal.setDailyStepGoal(
                    goal.getDailyStepGoal()
            );

            existingGoal.setDailyWaterGoal(
                    goal.getDailyWaterGoal()
            );

            existingGoal.setDailySleepGoal(
                    goal.getDailySleepGoal()
            );

            existingGoal.setDailyWorkoutGoal(
                    goal.getDailyWorkoutGoal()
            );

            return goalRepository.save(existingGoal);
        }

        goal.setUser(user);

        return goalRepository.save(goal);
    }

    public Goal getById(Long id) {

        User user = getCurrentUser();

        return goalRepository.findByIdAndUser(id, user)
                .orElseThrow(() ->
                        new RuntimeException("Goal not found"));
    }

    public List<Goal> getAllGoals() {

        User user = getCurrentUser();

        return goalRepository.findByUser(user);
    }

    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }
}