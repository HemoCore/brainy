package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.model.User;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class GetProfileTest {

    private final InMemoryRepositories.Skills skills = new InMemoryRepositories.Skills()
            .with(1L, "HTML").with(2L, "CSS").with(3L, "JavaScript");

    @Test
    void returnsKnownSkillsSortedByName() {
        var users = new InMemoryRepositories.Users().with(new User(1L, "Test", Set.of(3L, 1L)));

        var result = new GetProfile(users, skills).knownSkills(1L);

        assertThat(result).extracting(Skill::name).containsExactly("HTML", "JavaScript");
    }

    @Test
    void returnsEmptyListWhenNothingDeclared() {
        var users = new InMemoryRepositories.Users().with(new User(1L, "Test", Set.of()));

        assertThat(new GetProfile(users, skills).knownSkills(1L)).isEmpty();
    }

    @Test
    void failsWhenUserDoesNotExist() {
        var getProfile = new GetProfile(new InMemoryRepositories.Users(), skills);

        assertThatThrownBy(() -> getProfile.knownSkills(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
