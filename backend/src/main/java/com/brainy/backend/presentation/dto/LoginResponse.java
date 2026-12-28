package com.brainy.backend.presentation.dto;

import com.brainy.backend.application.usecase.LogIn;

import java.time.Instant;

public record LoginResponse(String token, Instant expiresAt, AccountDto user) {

    public static LoginResponse from(LogIn.Session session) {
        return new LoginResponse(session.token().value(), session.token().expiresAt(),
                AccountDto.from(session.account()));
    }
}
