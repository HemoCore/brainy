package com.brainy.backend.domain.port;

import com.brainy.backend.domain.model.Goal;

import java.util.Optional;

public interface GoalRepository {

    Optional<Goal> findByUserId(Long userId);

    /** Crée l'objectif de l'apprenant ou remplace celui qu'il avait déjà. */
    Goal save(Goal goal);
}
