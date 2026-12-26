
package com.fittrack.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "profile",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_profile_user_id",
            columnNames = "user_id"
        )
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Profile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private Integer age;

    private Double height;

    private Double startingWeight;

    private Double weight;

    private Double targetWeight;

    private String fitnessGoal;

    private String foodPreference;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "user_id",
        nullable = false,
        unique = true
    )
    @JsonIgnore
    private User user;
}
