package com.brainy.backend.domain.model;

/**
 * Objectif d'apprentissage : la compétence que l'apprenant veut acquérir.
 * Un seul objectif par apprenant au Sprint 1. C'est l'arrivée du parcours (US07).
 */
public record Goal(Long userId, Long skillId) {
}
