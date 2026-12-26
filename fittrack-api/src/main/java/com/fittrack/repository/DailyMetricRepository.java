package com.fittrack.repository;

import com.fittrack.entity.DailyMetric;
import com.fittrack.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyMetricRepository
        extends JpaRepository<DailyMetric, Long> {

    List<DailyMetric> findByDateBetween(
            LocalDate startDate,
            LocalDate endDate
    );

    List<DailyMetric> findByUser(User user);

    List<DailyMetric> findByUserAndDateBetween(
            User user,
            LocalDate startDate,
            LocalDate endDate
    );

    Optional<DailyMetric> findByIdAndUser(
            Long id,
            User user
    );

    Optional<DailyMetric> findByUserAndDate(
            User user,
            LocalDate date
 );
}