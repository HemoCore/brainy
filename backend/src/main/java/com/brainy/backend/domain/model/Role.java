package com.brainy.backend.domain.model;

public enum Role {
    LEARNER,
    TRAINER,
    ADMIN;

    /** Le rôle administrateur ne se choisit pas : ce compte est créé par l'application. */
    public boolean canSelfRegister() {
        return this != ADMIN;
    }
}
