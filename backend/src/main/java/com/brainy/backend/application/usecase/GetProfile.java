package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.model.User;
import com.brainy.backend.domain.port.SkillRepository;
import com.brainy.backend.domain.port.UserRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class GetProfile {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;

    public GetProfile(UserRepository userRepository, SkillRepository skillRepository) {
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
    }

    public List<Skill> knownSkills(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User " + userId + " not found"));
        return skillRepository.findAllById(user.knownSkillIds()).stream()
                .sorted(Comparator.comparing(Skill::name))
                .toList();
    }
}
