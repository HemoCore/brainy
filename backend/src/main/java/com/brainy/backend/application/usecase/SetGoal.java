package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Goal;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.port.GoalRepository;
import com.brainy.backend.domain.port.SkillRepository;
import com.brainy.backend.domain.port.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class SetGoal {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final GoalRepository goalRepository;

    public SetGoal(UserRepository userRepository, SkillRepository skillRepository, GoalRepository goalRepository) {
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
        this.goalRepository = goalRepository;
    }

    /** Définit l'objectif de l'apprenant ou remplace celui qu'il avait. */
    public Skill set(Long userId, Long skillId) {
        if (userRepository.findById(userId).isEmpty()) {
            throw new ResourceNotFoundException("User " + userId + " not found");
        }
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill " + skillId + " not found"));
        goalRepository.save(new Goal(userId, skillId));
        return skill;
    }
}
