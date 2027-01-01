package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.usecase.GetProfile;
import com.brainy.backend.application.usecase.UpdateProfile;
import com.brainy.backend.presentation.dto.UpdateUserSkillsRequest;
import com.brainy.backend.presentation.dto.UserSkillDto;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/user")
public class ProfileController {

    private final GetProfile getProfile;
    private final UpdateProfile updateProfile;

    public ProfileController(GetProfile getProfile, UpdateProfile updateProfile) {
        this.getProfile = getProfile;
        this.updateProfile = updateProfile;
    }

    @GetMapping("/skills")
    public List<UserSkillDto> getKnownSkills(@CurrentUserId Long userId) {
        return getProfile.knownSkills(userId).stream()
                .map(UserSkillDto::from)
                .toList();
    }

    @PutMapping("/skills")
    public List<UserSkillDto> updateKnownSkills(@CurrentUserId Long userId,
                                                @Valid @RequestBody UpdateUserSkillsRequest request) {
        return updateProfile.replaceKnownSkills(userId, request.skillIds()).stream()
                .map(UserSkillDto::from)
                .toList();
    }
}
