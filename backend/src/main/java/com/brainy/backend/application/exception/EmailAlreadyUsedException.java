package com.brainy.backend.application.exception;

/** Un compte existe déjà avec cet email (409 Conflict). */
public class EmailAlreadyUsedException extends RuntimeException {

    public EmailAlreadyUsedException() {
        super("An account already exists with this email");
    }
}
