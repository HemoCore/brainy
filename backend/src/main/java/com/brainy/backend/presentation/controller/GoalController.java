package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.usecase.GetGoal;
import com.brainy.backend.application.usecase.SetGoal;
import com.brainy.backend.presentation.dto.GoalDto;
import com.brainy.backend.presentation.dto.SetGoalRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user")
public class GoalController {

    private final GetGoal getGoal;
    private final SetGoal setGoal;

    public GoalController(GetGoal getGoal, SetGoal setGoal) {
        this.getGoal = getGoal;
        this.setGoal = setGoal;
    }

    /** 200 avec l'objectif, ou 204 No Content si l'apprenant n'en a pas encore. */
    @GetMapping("/goal")
    public ResponseEntity<GoalDto> getGoal(@CurrentUserId Long userId) {
        return getGoal.skillOf(userId)
                .map(GoalDto::from)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping("/goal")
    public GoalDto setGoal(@CurrentUserId Long userId,
                           @Valid @RequestBody SetGoalRequest request) {
        return GoalDto.from(setGoal.set(userId, request.skillId()));
    }
}
