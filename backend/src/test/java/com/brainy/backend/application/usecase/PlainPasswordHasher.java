package com.brainy.backend.application.usecase;

import com.brainy.backend.domain.port.PasswordHasher;

/** Faux chiffrement lisible, pour tester les cas d'utilisation sans BCrypt. */
final class PlainPasswordHasher implements PasswordHasher {

    @Override
    public String hash(String rawPassword) {
        return "hashed:" + rawPassword;
    }

    @Override
    public boolean matches(String rawPassword, String hash) {
        return hash(rawPassword).equals(hash);
    }
}
