package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Goal;
import com.brainy.backend.domain.model.User;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SetGoalTest {

    private final InMemoryRepositories.Users users = new InMemoryRepositories.Users()
            .with(new User(1L, "Test", Set.of()));
    private final InMemoryRepositories.Skills skills = new InMemoryRepositories.Skills()
            .with(4L, "TypeScript").with(5L, "Angular");
    private final InMemoryRepositories.Goals goals = new InMemoryRepositories.Goals();
    private final SetGoal setGoal = new SetGoal(users, skills, goals);

    @Test
    void definesTheGoal() {
        var skill = setGoal.set(1L, 5L);

        assertThat(skill.name()).isEqualTo("Angular");
        assertThat(goals.findByUserId(1L)).contains(new Goal(1L, 5L));
    }

    @Test
    void replacesThePreviousGoal() {
        goals.with(new Goal(1L, 4L));

        setGoal.set(1L, 5L);

        assertThat(goals.findByUserId(1L)).contains(new Goal(1L, 5L));
    }

    @Test
    void rejectsUnknownSkillAndKeepsPreviousGoal() {
        goals.with(new Goal(1L, 4L));

        assertThatThrownBy(() -> setGoal.set(1L, 42L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("42");
        assertThat(goals.findByUserId(1L)).contains(new Goal(1L, 4L));
    }

    @Test
    void failsWhenUserDoesNotExist() {
        assertThatThrownBy(() -> setGoal.set(99L, 5L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
