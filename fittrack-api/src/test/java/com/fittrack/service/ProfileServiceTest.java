package com.fittrack.service;

import com.fittrack.dto.RegisterRequest;
import com.fittrack.entity.Profile;
import com.fittrack.entity.User;
import com.fittrack.repository.ProfileRepository;
import com.fittrack.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ProfileServiceTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProfileRepository profileRepository;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @Test
    @Transactional
    void registerCreatesUserAndProfileAtomically() {
        String email = "phase1_unit_test@example.com";
        userService.register(RegisterRequest.builder()
                .name("Unit Tester")
                .email(email)
                .password("Password123!")
                .build());

        User savedUser = userRepository.findByEmail(email).orElseThrow();
        Profile savedProfile = profileRepository.findByUser(savedUser).orElseThrow();

        assertThat(savedProfile.getName()).isEqualTo("Unit Tester");
        assertThat(savedProfile.getUser().getId()).isEqualTo(savedUser.getId());
    }

    @Test
    @WithMockUser(username = "missing_profile_unit@example.com")
    void getMyProfileCreatesDefaultOnceWhenMissingAndIgnoresClientIdOnUpdate() throws Exception {
        User user = userRepository.save(User.builder()
                .name("Legacy User")
                .email("missing_profile_unit@example.com")
                .password("encoded")
                .role("USER")
                .build());

        try {
            assertThat(profileRepository.findByUser(user)).isEmpty();

            mockMvc.perform(get("/api/profile/me"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.name").value("Legacy User"));

            Profile first = profileRepository.findByUser(user).orElseThrow();

            mockMvc.perform(get("/api/profile/me"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.id").value(first.getId()))
                    .andExpect(jsonPath("$.name").value("Legacy User"));

            String updatePayload = """
                    {
                      "id": 999999,
                      "name": "Legacy User Updated",
                      "age": 28,
                      "height": 172.5,
                      "startingWeight": 75.0,
                      "weight": 72.0,
                      "targetWeight": 68.0,
                      "fitnessGoal": "Weight Loss",
                      "foodPreference": "Vegetarian"
                    }
                    """;

            mockMvc.perform(put("/api/profile/me")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(updatePayload))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.id").value(first.getId()))
                    .andExpect(jsonPath("$.name").value("Legacy User Updated"))
                    .andExpect(jsonPath("$.age").value(28))
                    .andExpect(jsonPath("$.fitnessGoal").value("Weight Loss"));

            Profile updated = profileRepository.findByUser(user).orElseThrow();
            assertThat(updated.getId()).isEqualTo(first.getId());
            assertThat(updated.getName()).isEqualTo("Legacy User Updated");
        } finally {
            profileRepository.findByUser(user).ifPresent(profileRepository::delete);
            userRepository.delete(user);
        }
    }

    @Test
    void getMyProfileHandlesConcurrentRequestsWithoutDuplicateOrRollbackError() throws Exception {
        String email = "concurrent_" + UUID.randomUUID() + "@example.com";
        User user = userRepository.save(User.builder()
                .name("Concurrent User")
                .email(email)
                .password("encoded")
                .role("USER")
                .build());

        int threads = 4;
        ExecutorService executor = Executors.newFixedThreadPool(threads);
        CyclicBarrier allObservedMissingProfile = new CyclicBarrier(threads);
        AtomicInteger emptyObservations = new AtomicInteger(0);
        AtomicInteger saveAttempts = new AtomicInteger(0);

        ProfileRepository coordinatedRepo = (ProfileRepository) Proxy.newProxyInstance(
                ProfileRepository.class.getClassLoader(),
                new Class<?>[]{ProfileRepository.class},
                (proxy, method, args) -> {
                    try {
                        Object result = method.invoke(profileRepository, args);
                        if ("findByUser".equals(method.getName())
                                && result instanceof Optional<?> opt
                                && opt.isEmpty()) {
                            emptyObservations.incrementAndGet();
                            allObservedMissingProfile.await(10, TimeUnit.SECONDS);
                        } else if ("saveAndFlush".equals(method.getName())) {
                            saveAttempts.incrementAndGet();
                        }
                        return result;
                    } catch (InvocationTargetException ex) {
                        if ("saveAndFlush".equals(method.getName())) {
                            saveAttempts.incrementAndGet();
                        }
                        throw ex.getCause();
                    }
                });

        ProfileService coordinatedService = new ProfileService(
                coordinatedRepo,
                userRepository,
                transactionManager);

        try {
            List<Callable<Profile>> tasks = new ArrayList<>();
            for (int i = 0; i < threads; i++) {
                tasks.add(() -> {
                    SecurityContextHolder.getContext().setAuthentication(
                            new UsernamePasswordAuthenticationToken(email, null, List.of()));
                    try {
                        return coordinatedService.getMyProfile();
                    } finally {
                        SecurityContextHolder.clearContext();
                    }
                });
            }

            List<Future<Profile>> futures = new ArrayList<>();
            for (Callable<Profile> task : tasks) {
                futures.add(executor.submit(task));
            }

            List<Profile> results = new ArrayList<>();
            for (Future<Profile> future : futures) {
                results.add(future.get(15, TimeUnit.SECONDS));
            }

            Set<Long> profileIds = results.stream()
                    .map(Profile::getId)
                    .collect(Collectors.toSet());

            assertThat(emptyObservations.get()).isEqualTo(threads);
            assertThat(saveAttempts.get()).isEqualTo(threads);
            assertThat(profileIds).hasSize(1);
            assertThat(results).allSatisfy(p ->
                    assertThat(p.getName()).isEqualTo("Concurrent User"));
            assertThat(profileRepository.findAll().stream()
                    .filter(p -> p.getUser() != null && user.getId().equals(p.getUser().getId()))
                    .count()).isEqualTo(1);
        } finally {
            executor.shutdownNow();
            profileRepository.findByUser(user).ifPresent(profileRepository::delete);
            userRepository.delete(user);
        }
    }
}
