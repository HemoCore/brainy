package com.brainy.backend.presentation.dto;

import com.brainy.backend.domain.model.Role;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.nio.charset.StandardCharsets;

/** Corps de POST /api/auth/register. */
public record RegisterRequest(
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank @Size(min = 8) String password,
        @NotNull Role role) {

    private static final int BCRYPT_MAX_BYTES = 72;

    /** BCrypt refuse au-delà de 72 octets (un caractère accentué en compte deux). */
    @AssertTrue(message = "must not exceed 72 bytes")
    boolean isPasswordWithinBcryptLimit() {
        return password == null || password.getBytes(StandardCharsets.UTF_8).length <= BCRYPT_MAX_BYTES;
    }
}
