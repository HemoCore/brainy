package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.usecase.GenerateLearningPath;
import com.brainy.backend.presentation.dto.LearningPathDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user")
public class LearningPathController {

    private final GenerateLearningPath generateLearningPath;

    public LearningPathController(GenerateLearningPath generateLearningPath) {
        this.generateLearningPath = generateLearningPath;
    }

    /** Calculé à chaque appel : le parcours suit toujours le profil et l'objectif actuels. */
    @GetMapping("/learning-path")
    public LearningPathDto getLearningPath(@CurrentUserId Long userId) {
        return LearningPathDto.from(generateLearningPath.forUser(userId));
    }
}
