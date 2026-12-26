package com.fittrack.service;

import com.fittrack.entity.Profile;
import com.fittrack.entity.User;
import com.fittrack.repository.ProfileRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final TransactionTemplate requiresNewTransactionTemplate;

    public ProfileService(
            ProfileRepository profileRepository,
            UserRepository userRepository,
            PlatformTransactionManager transactionManager) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.requiresNewTransactionTemplate =
                new TransactionTemplate(transactionManager);
        this.requiresNewTransactionTemplate.setPropagationBehavior(
                TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    @Transactional
    public Profile saveProfile(Profile profile) {

        User user = getCurrentUser();

        Profile existingProfile =
                profileRepository.findByUser(user)
                        .orElse(null);

        if (existingProfile != null) {
            copyEditableFields(profile, existingProfile);
            return profileRepository.save(existingProfile);
        }

        Profile newProfile = Profile.builder()
                .user(user)
                .build();
        copyEditableFields(profile, newProfile);

        return profileRepository.save(newProfile);
    }

    public Profile getProfile(Long id) {

        User user = getCurrentUser();

        return profileRepository.findByIdAndUser(id, user)
                .orElseThrow(() ->
                        new RuntimeException("Profile not found"));
    }

    public Profile getMyProfile() {

        User user = getCurrentUser();

        return profileRepository.findByUser(user)
                .orElseGet(() -> createDefaultProfile(user));
    }

    private Profile createDefaultProfile(User user) {
        Profile defaultProfile = Profile.builder()
                .name(user.getName())
                .user(user)
                .build();

        try {
            return requiresNewTransactionTemplate.execute(status ->
                    profileRepository.saveAndFlush(defaultProfile));
        } catch (DataIntegrityViolationException ex) {
            return profileRepository.findByUser(user)
                    .orElseThrow(() -> ex);
        }
    }

    private void copyEditableFields(Profile source, Profile target) {
        if (source == null) {
            return;
        }
        target.setName(source.getName());
        target.setAge(source.getAge());
        target.setHeight(source.getHeight());
        target.setStartingWeight(source.getStartingWeight());
        target.setWeight(source.getWeight());
        target.setTargetWeight(source.getTargetWeight());
        target.setFitnessGoal(source.getFitnessGoal());
        target.setFoodPreference(source.getFoodPreference());
    }

    public List<Profile> getAllProfiles() {

        User user = getCurrentUser();

        return profileRepository.findByUser(user)
                .map(List::of)
                .orElseGet(List::of);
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