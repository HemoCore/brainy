package com.brainy.backend.presentation.dto;

import jakarta.validation.constraints.NotNull;

/** Corps de PUT /api/user/goal. */
public record SetGoalRequest(@NotNull Long skillId) {
}
