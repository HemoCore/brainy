package com.brainy.backend.application.exception;

/**
 * Le parcours ne peut pas être calculé tant que l'apprenant n'a pas d'objectif (409 Conflict).
 */
public class GoalNotDefinedException extends RuntimeException {

    public GoalNotDefinedException(Long userId) {
        super("User " + userId + " has no goal defined");
    }
}
