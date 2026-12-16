package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.GoalNotDefinedException;
import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Goal;
import com.brainy.backend.domain.model.LearningPath;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.model.User;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class GenerateLearningPathTest {

    private final InMemoryRepositories.Skills skills = new InMemoryRepositories.Skills()
            .with(new Skill(1L, "HTML", "", 1L, Set.of()))
            .with(new Skill(2L, "CSS", "", 1L, Set.of(1L)))
            .with(new Skill(3L, "JavaScript", "", 1L, Set.of(1L, 2L)));

    @Test
    void buildsPathFromKnownSkillsAndGoal() {
        var users = new InMemoryRepositories.Users().with(new User(1L, "Test", Set.of(1L)));
        var goals = new InMemoryRepositories.Goals().with(new Goal(1L, 3L));

        LearningPath path = new GenerateLearningPath(users, goals, skills).forUser(1L);

        assertThat(path.goal().name()).isEqualTo("JavaScript");
        assertThat(path.goalReached()).isFalse();
        assertThat(path.steps()).extracting(Skill::name).containsExactly("CSS", "JavaScript");
    }

    @Test
    void reportsGoalReachedWhenGoalIsKnown() {
        var users = new InMemoryRepositories.Users().with(new User(1L, "Test", Set.of(3L)));
        var goals = new InMemoryRepositories.Goals().with(new Goal(1L, 3L));

        LearningPath path = new GenerateLearningPath(users, goals, skills).forUser(1L);

        assertThat(path.goalReached()).isTrue();
        assertThat(path.steps()).isEmpty();
    }

    @Test
    void failsWhenNoGoalIsDefined() {
        var users = new InMemoryRepositories.Users().with(new User(1L, "Test", Set.of()));
        var useCase = new GenerateLearningPath(users, new InMemoryRepositories.Goals(), skills);

        assertThatThrownBy(() -> useCase.forUser(1L)).isInstanceOf(GoalNotDefinedException.class);
    }

    @Test
    void failsWhenUserDoesNotExist() {
        var useCase = new GenerateLearningPath(new InMemoryRepositories.Users(), new InMemoryRepositories.Goals(), skills);

        assertThatThrownBy(() -> useCase.forUser(99L)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void failsWhenGoalSkillDoesNotExist() {
        var users = new InMemoryRepositories.Users().with(new User(1L, "Test", Set.of()));
        var goals = new InMemoryRepositories.Goals().with(new Goal(1L, 42L));
        var useCase = new GenerateLearningPath(users, goals, skills);

        assertThatThrownBy(() -> useCase.forUser(1L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("42");
    }
}
