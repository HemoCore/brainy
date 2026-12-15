package com.brainy.backend.presentation.dto;

import com.brainy.backend.domain.model.Skill;

public record UserSkillDto(Long id, String name) {

    public static UserSkillDto from(Skill skill) {
        return new UserSkillDto(skill.id(), skill.name());
    }
}
