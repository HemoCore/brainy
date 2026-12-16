package com.brainy.backend.domain.service;

import com.brainy.backend.domain.model.LearningPath;
import com.brainy.backend.domain.model.Skill;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class LearningPathGenerator {

    /**
     * @param goal          compétence visée
     * @param knownSkillIds compétences déjà maîtrisées par l'apprenant
     * @param skillsById    toutes les compétences, pour suivre les prérequis
     * @throws IllegalStateException si les prérequis forment un cycle ou référencent une compétence absente
     */
    public LearningPath generate(Skill goal, Set<Long> knownSkillIds, Map<Long, Skill> skillsById) {
        if (knownSkillIds.contains(goal.id())) {
            return LearningPath.reached(goal);
        }
        Walk walk = new Walk(knownSkillIds, skillsById);
        walk.visit(goal);
        return new LearningPath(goal, false, walk.steps);
    }

    /** État d'un calcul : isolé dans un objet pour que le générateur reste sans état. */
    private static final class Walk {
        private final Set<Long> knownSkillIds;
        private final Map<Long, Skill> skillsById;
        private final Set<Long> added = new HashSet<>();
        private final Set<Long> inProgress = new HashSet<>();
        private final List<Skill> steps = new ArrayList<>();

        private Walk(Set<Long> knownSkillIds, Map<Long, Skill> skillsById) {
            this.knownSkillIds = knownSkillIds;
            this.skillsById = skillsById;
        }

        private void visit(Skill skill) {
            if (knownSkillIds.contains(skill.id()) || added.contains(skill.id())) {
                return;
            }
            if (!inProgress.add(skill.id())) {
                throw new IllegalStateException("Prerequisite cycle detected on skill " + skill.id());
            }
            // Tri par id : l'ordre d'un Set n'est pas garanti, le parcours doit être reproductible.
            skill.prerequisiteIds().stream()
                    .sorted()
                    .map(this::lookup)
                    .forEach(this::visit);
            inProgress.remove(skill.id());
            added.add(skill.id());
            steps.add(skill);
        }

        private Skill lookup(Long skillId) {
            Skill skill = skillsById.get(skillId);
            if (skill == null) {
                throw new IllegalStateException("Unknown prerequisite skill " + skillId);
            }
            return skill;
        }
    }
}
