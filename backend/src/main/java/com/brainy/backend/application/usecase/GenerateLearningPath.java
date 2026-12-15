package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.GoalNotDefinedException;
import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Goal;
import com.brainy.backend.domain.model.LearningPath;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.model.User;
import com.brainy.backend.domain.port.GoalRepository;
import com.brainy.backend.domain.port.SkillRepository;
import com.brainy.backend.domain.port.UserRepository;
import com.brainy.backend.domain.service.LearningPathGenerator;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class GenerateLearningPath {

    private final UserRepository userRepository;
    private final GoalRepository goalRepository;
    private final SkillRepository skillRepository;
    private final LearningPathGenerator generator = new LearningPathGenerator();

    public GenerateLearningPath(UserRepository userRepository,
                                GoalRepository goalRepository,
                                SkillRepository skillRepository) {
        this.userRepository = userRepository;
        this.goalRepository = goalRepository;
        this.skillRepository = skillRepository;
    }

    public LearningPath forUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User " + userId + " not found"));
        Goal goal = goalRepository.findByUserId(userId)
                .orElseThrow(() -> new GoalNotDefinedException(userId));

        Map<Long, Skill> skillsById = skillRepository.findAll().stream()
                .collect(Collectors.toMap(Skill::id, Function.identity()));
        Skill goalSkill = skillsById.get(goal.skillId());
        if (goalSkill == null) {
            throw new ResourceNotFoundException("Skill " + goal.skillId() + " not found");
        }

        return generator.generate(goalSkill, user.knownSkillIds(), skillsById);
    }
}
