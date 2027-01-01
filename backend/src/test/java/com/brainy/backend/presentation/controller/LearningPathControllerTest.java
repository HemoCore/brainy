package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.exception.GoalNotDefinedException;
import com.brainy.backend.application.usecase.GenerateLearningPath;
import com.brainy.backend.domain.model.LearningPath;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.infrastructure.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Set;

import static com.brainy.backend.presentation.controller.Learners.learner;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(LearningPathController.class)
@Import(SecurityConfig.class)
class LearningPathControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private GenerateLearningPath generateLearningPath;

    private static Skill skill(Long id, String name) {
        return new Skill(id, name, "", 1L, Set.of());
    }

    @Test
    void returnsStepsNumberedFromOne() throws Exception {
        Skill angular = skill(5L, "Angular");
        when(generateLearningPath.forUser(1L)).thenReturn(
                new LearningPath(angular, false, List.of(skill(3L, "JavaScript"), skill(4L, "TypeScript"), angular)));

        mockMvc.perform(get("/api/user/learning-path").with(learner(1L)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.goal.id").value(5))
                .andExpect(jsonPath("$.goal.name").value("Angular"))
                .andExpect(jsonPath("$.goalReached").value(false))
                .andExpect(jsonPath("$.steps.length()").value(3))
                .andExpect(jsonPath("$.steps[0].order").value(1))
                .andExpect(jsonPath("$.steps[0].skillId").value(3))
                .andExpect(jsonPath("$.steps[0].name").value("JavaScript"))
                .andExpect(jsonPath("$.steps[2].order").value(3))
                .andExpect(jsonPath("$.steps[2].name").value("Angular"));
    }

    @Test
    void returnsEmptyStepsWhenGoalIsReached() throws Exception {
        when(generateLearningPath.forUser(1L)).thenReturn(LearningPath.reached(skill(5L, "Angular")));

        mockMvc.perform(get("/api/user/learning-path").with(learner(1L)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.goalReached").value(true))
                .andExpect(jsonPath("$.steps").isEmpty());
    }

    @Test
    void returnsConflictWhenNoGoalIsDefined() throws Exception {
        when(generateLearningPath.forUser(1L)).thenThrow(new GoalNotDefinedException(1L));

        mockMvc.perform(get("/api/user/learning-path").with(learner(1L)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("User 1 has no goal defined"));
    }
}
