package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.model.User;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class UpdateProfileTest {

    private final InMemoryRepositories.Skills skills = new InMemoryRepositories.Skills()
            .with(1L, "HTML").with(2L, "CSS").with(3L, "JavaScript");
    private final InMemoryRepositories.Users users = new InMemoryRepositories.Users()
            .with(new User(1L, "Test", Set.of(1L)));
    private final UpdateProfile updateProfile = new UpdateProfile(users, skills);

    @Test
    void replacesTheWholeSelection() {
        var result = updateProfile.replaceKnownSkills(1L, List.of(3L, 2L));

        assertThat(result).extracting(Skill::name).containsExactly("CSS", "JavaScript");
        assertThat(users.findById(1L).orElseThrow().knownSkillIds()).containsExactlyInAnyOrder(2L, 3L);
    }

    @Test
    void emptyListClearsTheSelection() {
        assertThat(updateProfile.replaceKnownSkills(1L, List.of())).isEmpty();
        assertThat(users.findById(1L).orElseThrow().knownSkillIds()).isEmpty();
    }

    @Test
    void ignoresDuplicateIds() {
        var result = updateProfile.replaceKnownSkills(1L, List.of(2L, 2L));

        assertThat(result).extracting(Skill::id).containsExactly(2L);
    }

    @Test
    void rejectsUnknownSkillsAndKeepsPreviousSelection() {
        assertThatThrownBy(() -> updateProfile.replaceKnownSkills(1L, List.of(2L, 42L)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("42");
        assertThat(users.findById(1L).orElseThrow().knownSkillIds()).containsExactly(1L);
    }

    @Test
    void failsWhenUserDoesNotExist() {
        assertThatThrownBy(() -> updateProfile.replaceKnownSkills(99L, List.of(1L)))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
