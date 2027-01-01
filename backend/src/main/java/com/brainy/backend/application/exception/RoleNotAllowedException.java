package com.brainy.backend.application.exception;

import com.brainy.backend.domain.model.Role;

/** Le rôle demandé ne peut pas être choisi à l'inscription (400 Bad Request). */
public class RoleNotAllowedException extends RuntimeException {

    public RoleNotAllowedException(Role role) {
        super("Role " + role + " cannot be chosen at registration");
    }
}
