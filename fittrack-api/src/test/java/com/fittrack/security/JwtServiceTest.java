package com.fittrack.security;

import org.junit.jupiter.api.Test;

import java.security.SecureRandom;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

class JwtServiceTest {

    @Test
    void rejectsSigningSecretsShorterThanThirtyTwoBytes() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new JwtService("short"));
    }

    @Test
    void distinguishesAccessAndRefreshTokens() {
        byte[] key = new byte[48];
        new SecureRandom().nextBytes(key);
        JwtService jwtService = new JwtService(
                Base64.getEncoder().encodeToString(key));

        String accessToken = jwtService.generateToken("test@example.com");
        String refreshToken = jwtService.generateRefreshToken("test@example.com");

        assertThat(jwtService.isTokenValid(accessToken)).isTrue();
        assertThat(jwtService.isRefreshTokenValid(accessToken)).isFalse();
        assertThat(jwtService.isTokenValid(refreshToken)).isFalse();
        assertThat(jwtService.isRefreshTokenValid(refreshToken)).isTrue();
    }
}
