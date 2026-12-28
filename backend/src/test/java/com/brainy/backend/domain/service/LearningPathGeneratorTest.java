package com.brainy.backend.domain.service;

import com.brainy.backend.domain.model.LearningPath;
import com.brainy.backend.domain.model.Skill;
import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LearningPathGeneratorTest {

    private final LearningPathGenerator generator = new LearningPathGenerator();

    // Même graphe que les données de démonstration (V2__demo_data.sql).
    private static final Skill HTML = skill(1L, "HTML");
    private static final Skill CSS = skill(2L, "CSS", 1L);
    private static final Skill JAVASCRIPT = skill(3L, "JavaScript", 1L, 2L);
    private static final Skill TYPESCRIPT = skill(4L, "TypeScript", 3L);
    private static final Skill ANGULAR = skill(5L, "Angular", 4L);
    private static final Skill GIT = skill(6L, "Git");

    private static final Map<Long, Skill> WEB = byId(HTML, CSS, JAVASCRIPT, TYPESCRIPT, ANGULAR, GIT);

    @Test
    void ordersEveryPrerequisiteBeforeTheGoalWhenNothingIsKnown() {
        LearningPath path = generator.generate(ANGULAR, Set.of(), WEB);

        assertThat(path.goalReached()).isFalse();
        assertThat(path.goal()).isEqualTo(ANGULAR);
        assertThat(path.steps()).extracting(Skill::name)
                .containsExactly("HTML", "CSS", "JavaScript", "TypeScript", "Angular");
    }

    @Test
    void excludesSkillsAlreadyKnown() {
        LearningPath path = generator.generate(ANGULAR, Set.of(1L, 2L), WEB);

        assertThat(path.steps()).extracting(Skill::name)
                .containsExactly("JavaScript", "TypeScript", "Angular");
    }

    @Test
    void skipsPrerequisitesOfAKnownSkill() {
        // Connaître TypeScript suppose d'avoir acquis HTML, CSS et JavaScript.
        LearningPath path = generator.generate(ANGULAR, Set.of(4L), WEB);

        assertThat(path.steps()).extracting(Skill::name).containsExactly("Angular");
    }

    @Test
    void reportsGoalReachedWithNoStepsWhenGoalIsKnown() {
        LearningPath path = generator.generate(ANGULAR, Set.of(5L), WEB);

        assertThat(path.goalReached()).isTrue();
        assertThat(path.goal()).isEqualTo(ANGULAR);
        assertThat(path.steps()).isEmpty();
    }

    @Test
    void returnsOnlyTheGoalWhenItHasNoPrerequisites() {
        LearningPath path = generator.generate(GIT, Set.of(), WEB);

        assertThat(path.goalReached()).isFalse();
        assertThat(path.steps()).containsExactly(GIT);
    }

    @Test
    void placesAllPrerequisitesOfASkillBeforeIt() {
        LearningPath path = generator.generate(JAVASCRIPT, Set.of(), WEB);

        assertThat(path.steps()).extracting(Skill::name).containsExactly("HTML", "CSS", "JavaScript");
    }

    @Test
    void listsASharedPrerequisiteOnlyOnce() {
        // Losange : D nécessite B et C, qui nécessitent tous deux A.
        Skill a = skill(1L, "A");
        Skill b = skill(2L, "B", 1L);
        Skill c = skill(3L, "C", 1L);
        Skill d = skill(4L, "D", 2L, 3L);

        LearningPath path = generator.generate(d, Set.of(), byId(a, b, c, d));

        assertThat(path.steps()).extracting(Skill::name).containsExactly("A", "B", "C", "D");
    }

    @Test
    void visitsPrerequisitesByIdSoTheResultIsReproducible() {
        // L'ordre d'itération de Set.of varie d'une exécution à l'autre : le tri par id doit l'écraser.
        Skill first = skill(10L, "First");
        Skill second = skill(20L, "Second");
        Skill third = skill(30L, "Third");
        Skill goal = skill(40L, "Goal", 30L, 10L, 20L);

        LearningPath path = generator.generate(goal, Set.of(), byId(first, second, third, goal));

        assertThat(path.steps()).extracting(Skill::name).containsExactly("First", "Second", "Third", "Goal");
    }

    @Test
    void failsOnAPrerequisiteCycle() {
        Skill a = skill(1L, "A", 3L);
        Skill b = skill(2L, "B", 1L);
        Skill c = skill(3L, "C", 2L);

        assertThatThrownBy(() -> generator.generate(c, Set.of(), byId(a, b, c)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("cycle");
    }

    @Test
    void failsWhenAPrerequisiteDoesNotExist() {
        Skill orphan = skill(1L, "Orphan", 99L);

        assertThatThrownBy(() -> generator.generate(orphan, Set.of(), byId(orphan)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("99");
    }

    @Test
    void returnsAnUnmodifiableListOfSteps() {
        LearningPath path = generator.generate(ANGULAR, Set.of(), WEB);

        assertThatThrownBy(() -> path.steps().add(GIT)).isInstanceOf(UnsupportedOperationException.class);
    }

    private static Skill skill(Long id, String name, Long... prerequisiteIds) {
        return new Skill(id, name, "", 1L, Set.of(prerequisiteIds));
    }

    private static Map<Long, Skill> byId(Skill... skills) {
        return Stream.of(skills).collect(Collectors.toMap(Skill::id, Function.identity()));
    }
}
