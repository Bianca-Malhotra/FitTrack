package com.fittrack.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(
    name = "daily_metrics",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_daily_metric_user_date",
            columnNames = {"user_id", "date"}
        )
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DailyMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate date;

    @Min(value = 0, message = "Steps cannot be negative")
    private Integer steps;

    @Min(value = 0, message = "Calories consumed cannot be negative")
    private Integer caloriesConsumed;

    @Min(value = 0, message = "Calories burned cannot be negative")
    private Integer caloriesBurned;

    @DecimalMin(
        value = "0.0",
        message = "Water cannot be negative"
    )
    private Double waterLiters;

    @DecimalMin(
        value = "0.0",
        message = "Sleep hours cannot be negative"
    )
    @DecimalMax(
        value = "24.0",
        message = "Sleep hours cannot exceed 24"
    )
    private Double sleepHours;

    private Boolean workoutCompleted;

    @Pattern(
        regexp = "Great|Good|Okay|Low",
        message = "Mood must be Great, Good, Okay, or Low"
    )
    private String mood;

    @Min(
        value = 1,
        message = "Energy level must be between 1 and 10"
    )
    @Max(
        value = 10,
        message = "Energy level must be between 1 and 10"
    )
    private Integer energyLevel;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @PrePersist
    public void prePersist() {
        if (date == null) {
            date = LocalDate.now();
        }
    }
}