package com.brainy.backend.presentation.dto;

import com.brainy.backend.domain.model.Skill;

import java.util.List;

public record SkillDto(Long id, String name, String description, List<Long> prerequisiteIds) {

    public static SkillDto from(Skill skill) {
        return new SkillDto(
                skill.id(),
                skill.name(),
                skill.description(),
                skill.prerequisiteIds().stream().sorted().toList()
        );
    }
}
