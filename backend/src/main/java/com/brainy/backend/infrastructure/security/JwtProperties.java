package com.brainy.backend.infrastructure.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

@ConfigurationProperties("brainy.security")
public record JwtProperties(String jwtSecret, Duration tokenLifetime) {

    /** HMAC-SHA256 exige une clé d'au moins 256 bits. */
    private static final int MIN_SECRET_BYTES = 32;

    public JwtProperties {
        if (jwtSecret == null || jwtSecret.getBytes(StandardCharsets.UTF_8).length < MIN_SECRET_BYTES) {
            throw new IllegalArgumentException(
                    "JWT_SECRET must be set to at least " + MIN_SECRET_BYTES + " characters, see .env.example");
        }
    }

    SecretKey secretKey() {
        return new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
    }

    /** Sans la clé, pour ne pas l'écrire dans les logs. */
    @Override
    public String toString() {
        return "JwtProperties[tokenLifetime=" + tokenLifetime + "]";
    }
}
