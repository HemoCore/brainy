package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.application.usecase.GetGoal;
import com.brainy.backend.application.usecase.SetGoal;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.infrastructure.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;
import java.util.Set;

import static com.brainy.backend.presentation.controller.Learners.learner;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(GoalController.class)
@Import(SecurityConfig.class)
class GoalControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private GetGoal getGoal;

    @MockitoBean
    private SetGoal setGoal;

    private static final Skill ANGULAR = new Skill(5L, "Angular", "", 1L, Set.of(4L));

    @Test
    void getReturnsTheGoal() throws Exception {
        when(getGoal.skillOf(1L)).thenReturn(Optional.of(ANGULAR));

        mockMvc.perform(get("/api/user/goal").with(learner(1L)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skillId").value(5))
                .andExpect(jsonPath("$.skillName").value("Angular"));
    }

    @Test
    void getWithoutGoalIsNoContent() throws Exception {
        when(getGoal.skillOf(1L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/user/goal").with(learner(1L)))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));
    }

    @Test
    void putSetsTheGoal() throws Exception {
        when(setGoal.set(1L, 5L)).thenReturn(ANGULAR);

        mockMvc.perform(put("/api/user/goal").with(learner(1L))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skillId\": 5}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skillId").value(5))
                .andExpect(jsonPath("$.skillName").value("Angular"));
    }

    @Test
    void putWithoutSkillIdIsBadRequest() throws Exception {
        mockMvc.perform(put("/api/user/goal").with(learner(1L))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(setGoal);
    }

    @Test
    void putWithUnknownSkillIsNotFound() throws Exception {
        when(setGoal.set(1L, 42L)).thenThrow(new ResourceNotFoundException("Skill 42 not found"));

        mockMvc.perform(put("/api/user/goal").with(learner(1L))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skillId\": 42}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Skill 42 not found"));
    }
}
