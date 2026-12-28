package com.brainy.backend.domain.model;

import java.util.Locale;

/**
 * Compte de connexion. Distinct de {@link User} (profil d'apprentissage) pour que
 * le mot de passe chiffré ne circule pas dans le reste de l'application.
 *
 * @param id null tant que le compte n'est pas enregistré
 */
public record Account(Long id, String firstName, String lastName, String email, String passwordHash, Role role) {

    public Account {
        email = normalizeEmail(email);
    }

    /** « A@x.fr » et « a@x.fr » désignent le même compte. */
    public static String normalizeEmail(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    /** Sans le mot de passe chiffré, pour ne pas l'écrire dans les logs. */
    @Override
    public String toString() {
        return "Account[id=" + id + ", role=" + role + "]";
    }
}
