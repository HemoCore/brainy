package com.brainy.backend.domain.model;

import java.time.Instant;

/** Token remis à l'utilisateur connecté, à renvoyer à chaque appel de l'API. */
public record AccessToken(String value, Instant expiresAt) {
}
