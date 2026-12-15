package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.model.User;
import com.brainy.backend.domain.port.SkillRepository;
import com.brainy.backend.domain.port.UserRepository;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;

@Service
public class UpdateProfile {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;

    public UpdateProfile(UserRepository userRepository, SkillRepository skillRepository) {
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
    }

    /**
     * Remplace toute la sélection des compétences connues (une liste vide efface la sélection).
     */
    public List<Skill> replaceKnownSkills(Long userId, Collection<Long> skillIds) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User " + userId + " not found"));

        Set<Long> requestedIds = Set.copyOf(skillIds);
        List<Skill> skills = skillRepository.findAllById(requestedIds);
        if (skills.size() != requestedIds.size()) {
            Set<Long> foundIds = skills.stream().map(Skill::id).collect(Collectors.toSet());
            Set<Long> missingIds = new TreeSet<>(requestedIds);
            missingIds.removeAll(foundIds);
            throw new ResourceNotFoundException("Skills " + missingIds + " not found");
        }

        userRepository.save(user.withKnownSkills(requestedIds));
        return skills.stream()
                .sorted(Comparator.comparing(Skill::name))
                .toList();
    }
}
