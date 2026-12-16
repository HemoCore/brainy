package com.brainy.backend.presentation.dto;

import com.brainy.backend.domain.model.LearningPath;
import com.brainy.backend.domain.model.Skill;

import java.util.List;
import java.util.stream.IntStream;

public record LearningPathDto(GoalDto goal, boolean goalReached, List<StepDto> steps) {

    public record GoalDto(Long id, String name) {
    }

    public record StepDto(int order, Long skillId, String name) {
    }

    public static LearningPathDto from(LearningPath path) {
        List<Skill> skills = path.steps();
        List<StepDto> steps = IntStream.range(0, skills.size())
                .mapToObj(index -> new StepDto(index + 1, skills.get(index).id(), skills.get(index).name()))
                .toList();
        return new LearningPathDto(
                new GoalDto(path.goal().id(), path.goal().name()),
                path.goalReached(),
                steps
        );
    }
}
