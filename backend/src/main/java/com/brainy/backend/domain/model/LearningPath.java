package com.brainy.backend.domain.model;

import java.util.List;

public record LearningPath(Skill goal, boolean goalReached, List<Skill> steps) {

    public LearningPath {
        steps = List.copyOf(steps);
    }

    public static LearningPath reached(Skill goal) {
        return new LearningPath(goal, true, List.of());
    }
}
