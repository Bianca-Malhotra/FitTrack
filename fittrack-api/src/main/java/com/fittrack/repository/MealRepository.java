package com.fittrack.repository;

import com.fittrack.entity.Meal;
import com.fittrack.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MealRepository extends JpaRepository<Meal, Long> {

    List<Meal> findByMealDate(LocalDate mealDate);

    List<Meal> findByUser(User user);

    List<Meal> findByUserAndMealDate(User user, LocalDate mealDate);

    Optional<Meal> findByIdAndUser(Long id, User user);
}