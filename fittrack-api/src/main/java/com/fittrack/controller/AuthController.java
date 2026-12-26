package com.fittrack.controller;

import com.fittrack.dto.AuthResponse;
import com.fittrack.dto.LoginRequest;
import com.fittrack.dto.RegisterRequest;
import com.fittrack.entity.User;
import com.fittrack.security.JwtService;
import com.fittrack.service.UserService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(
            UserService userService,
            JwtService jwtService) {

        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public AuthResponse register(
            @Valid @RequestBody RegisterRequest request) {

        String message = userService.register(request);

        return AuthResponse.builder()
                .token(null)
                .refreshToken(null)
                .message(message)
                .build();
    }

    @PostMapping("/login")
    public AuthResponse login(
            @Valid @RequestBody LoginRequest request) {

        User user = userService.login(request);

        String accessToken =
                jwtService.generateToken(user.getEmail());

        String refreshToken =
                jwtService.generateRefreshToken(user.getEmail());

        return AuthResponse.builder()
                .token(accessToken)
                .refreshToken(refreshToken)
                .message("Login successful.")
                .build();
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(
            @RequestBody Map<String, String> request) {

        String refreshToken = request.get("refreshToken");

        if (refreshToken == null
                || refreshToken.isBlank()
                || !jwtService.isRefreshTokenValid(refreshToken)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(AuthResponse.builder()
                            .token(null)
                            .refreshToken(null)
                            .message(
                                    "Refresh token is invalid or expired. Please log in again."
                            )
                            .build());
        }

        String email = jwtService.extractEmail(refreshToken);

        String newAccessToken =
                jwtService.generateToken(email);

        return ResponseEntity.ok(
                AuthResponse.builder()
                        .token(newAccessToken)
                        .refreshToken(refreshToken)
                        .message("Token refreshed successfully.")
                        .build()
        );
    }
}