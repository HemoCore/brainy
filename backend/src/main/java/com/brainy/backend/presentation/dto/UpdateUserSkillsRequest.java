package com.brainy.backend.presentation.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

/**
 * Corps de PUT /api/user/skills. Une liste vide est acceptée : l'apprenant ne connaît encore rien.
 */
public record UpdateUserSkillsRequest(@NotNull List<@NotNull Long> skillIds) {
}
