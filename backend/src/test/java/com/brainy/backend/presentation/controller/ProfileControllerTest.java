package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.application.usecase.GetProfile;
import com.brainy.backend.application.usecase.UpdateProfile;
import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.infrastructure.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Set;

import static com.brainy.backend.presentation.controller.Learners.learner;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProfileController.class)
@Import(SecurityConfig.class)
class ProfileControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private GetProfile getProfile;

    @MockitoBean
    private UpdateProfile updateProfile;

    private static Skill skill(Long id, String name) {
        return new Skill(id, name, "", 1L, Set.of());
    }

    @Test
    void getReturnsKnownSkills() throws Exception {
        when(getProfile.knownSkills(1L)).thenReturn(List.of(skill(1L, "HTML"), skill(2L, "CSS")));

        mockMvc.perform(get("/api/user/skills").with(learner(1L)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("HTML"))
                .andExpect(jsonPath("$[0].description").doesNotExist());
    }

    @Test
    void putReplacesSelection() throws Exception {
        when(updateProfile.replaceKnownSkills(1L, List.of(3L))).thenReturn(List.of(skill(3L, "JavaScript")));

        mockMvc.perform(put("/api/user/skills").with(learner(1L))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skillIds\": [3]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("JavaScript"));
    }

    @Test
    void putWithoutSkillIdsIsBadRequest() throws Exception {
        mockMvc.perform(put("/api/user/skills").with(learner(1L))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(updateProfile);
    }

    @Test
    void putWithUnknownSkillIsNotFound() throws Exception {
        when(updateProfile.replaceKnownSkills(anyLong(), any()))
                .thenThrow(new ResourceNotFoundException("Skills [42] not found"));

        mockMvc.perform(put("/api/user/skills").with(learner(1L))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skillIds\": [42]}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Skills [42] not found"));
    }
}
