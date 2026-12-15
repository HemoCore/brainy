package com.brainy.backend.application.usecase;

import com.brainy.backend.domain.model.Goal;
import com.brainy.backend.domain.model.Skill;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class GetGoalTest {

    private final InMemoryRepositories.Skills skills = new InMemoryRepositories.Skills()
            .with(5L, "Angular");

    @Test
    void returnsTheTargetedSkill() {
        var goals = new InMemoryRepositories.Goals().with(new Goal(1L, 5L));

        assertThat(new GetGoal(goals, skills).skillOf(1L)).map(Skill::name).contains("Angular");
    }

    @Test
    void isEmptyWhenNoGoalYet() {
        assertThat(new GetGoal(new InMemoryRepositories.Goals(), skills).skillOf(1L)).isEmpty();
    }
}
