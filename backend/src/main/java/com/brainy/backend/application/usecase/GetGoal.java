package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Goal;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.port.GoalRepository;
import com.brainy.backend.domain.port.SkillRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class GetGoal {

    private final GoalRepository goalRepository;
    private final SkillRepository skillRepository;

    public GetGoal(GoalRepository goalRepository, SkillRepository skillRepository) {
        this.goalRepository = goalRepository;
        this.skillRepository = skillRepository;
    }

    /** Compétence visée par l'apprenant, ou vide s'il n'a pas encore d'objectif. */
    public Optional<Skill> skillOf(Long userId) {
        return goalRepository.findByUserId(userId)
                .map(Goal::skillId)
                .map(skillId -> skillRepository.findById(skillId)
                        .orElseThrow(() -> new ResourceNotFoundException("Skill " + skillId + " not found")));
    }
}
