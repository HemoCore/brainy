package com.brainy.backend.presentation.dto;

import com.brainy.backend.domain.model.Skill;

public record GoalDto(Long skillId, String skillName) {

    public static GoalDto from(Skill skill) {
        return new GoalDto(skill.id(), skill.name());
    }
}
