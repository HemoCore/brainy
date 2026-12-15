package com.brainy.backend.domain.model;

import java.util.Set;

/**
 * Apprenant et compétences qu'il déclare déjà maîtriser.
 * Ces compétences sont le point de départ du calcul du parcours (US07).
 */
public record User(Long id, String name, Set<Long> knownSkillIds) {

    public User {
        knownSkillIds = Set.copyOf(knownSkillIds);
    }

    public User withKnownSkills(Set<Long> skillIds) {
        return new User(id, name, skillIds);
    }

    public boolean knows(Long skillId) {
        return knownSkillIds.contains(skillId);
    }
}
