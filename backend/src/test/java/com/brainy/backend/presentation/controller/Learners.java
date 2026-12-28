package com.brainy.backend.presentation.controller;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

/** Requêtes MockMvc envoyées par un apprenant connecté. */
final class Learners {

    private Learners() {
    }

    static RequestPostProcessor learner(Long userId) {
        return jwt().jwt(token -> token.subject(userId.toString()))
                .authorities(new SimpleGrantedAuthority("ROLE_LEARNER"));
    }
}
