package com.brainy.backend.application.exception;

/** Même message pour un email inconnu et un mauvais mot de passe : ne pas révéler qui a un compte (401). */
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException() {
        super("Invalid email or password");
    }
}
