package com.fittrack.repository;

import com.fittrack.entity.Profile;
import com.fittrack.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProfileRepository
        extends JpaRepository<Profile, Long> {

    Optional<Profile> findByUser(User user);

    Optional<Profile> findByIdAndUser(Long id, User user);
}