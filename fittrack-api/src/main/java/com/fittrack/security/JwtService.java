
package com.fittrack.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private static final long ACCESS_TOKEN_EXPIRATION_MS =
            15 * 60 * 1000L; // 15 minutes

    private static final long REFRESH_TOKEN_EXPIRATION_MS =
            7 * 24 * 60 * 60 * 1000L; // 7 days

    private static final String TOKEN_TYPE = "tokenType";
    private static final String ACCESS = "access";
    private static final String REFRESH = "refresh";

    private final SecretKey key;

    public JwtService(
            @Value("${jwt.secret}") String secret) {
        byte[] secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (secretBytes.length < 32) {
            throw new IllegalArgumentException(
                    "JWT_SECRET must be at least 32 UTF-8 bytes");
        }
        this.key = Keys.hmacShaKeyFor(secretBytes);
    }

    public String generateToken(String email) {
        return generateToken(email, ACCESS, ACCESS_TOKEN_EXPIRATION_MS);
    }

    public String generateRefreshToken(String email) {
        return generateToken(email, REFRESH, REFRESH_TOKEN_EXPIRATION_MS);
    }

    private String generateToken(
            String email,
            String tokenType,
            long expirationMs
    ) {
        Date now = new Date();

        return Jwts.builder()
                .setSubject(email)
                .claim(TOKEN_TYPE, tokenType)
                .setIssuedAt(now)
                .setExpiration(new Date(now.getTime() + expirationMs))
                .signWith(key)
                .compact();
    }

    public String extractEmail(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean isTokenValid(String token) {
        try {
            Claims claims = parseClaims(token);
            String type = claims.get(TOKEN_TYPE, String.class);

            // Accept previously issued access tokens without a tokenType
            // claim so existing sessions can continue until they expire.
            boolean isAccessToken = type == null || ACCESS.equals(type);

            return isAccessToken
                    && claims.getSubject() != null
                    && !claims.getSubject().isBlank()
                    && claims.getExpiration() != null
                    && claims.getExpiration().after(new Date());

        } catch (Exception e) {
            return false;
        }
    }

    public boolean isRefreshTokenValid(String token) {
        try {
            Claims claims = parseClaims(token);

            return REFRESH.equals(
                        claims.get(TOKEN_TYPE, String.class)
                    )
                    && claims.getSubject() != null
                    && !claims.getSubject().isBlank()
                    && claims.getExpiration() != null
                    && claims.getExpiration().after(new Date());

        } catch (Exception e) {
            return false;
        }
    }

    private Claims parseClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}
