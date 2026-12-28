package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.exception.EmailAlreadyUsedException;
import com.brainy.backend.application.exception.InvalidCredentialsException;
import com.brainy.backend.application.exception.RoleNotAllowedException;
import com.brainy.backend.application.usecase.LogIn;
import com.brainy.backend.application.usecase.RegisterAccount;
import com.brainy.backend.domain.model.AccessToken;
import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.model.Role;
import com.brainy.backend.infrastructure.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.Instant;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@Import(SecurityConfig.class)
class AuthControllerTest {

    private static final Account ADA = new Account(7L, "Ada", "Lovelace", "ada@example.org", "secret-hash", Role.LEARNER);

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private RegisterAccount registerAccount;

    @MockitoBean
    private LogIn logIn;

    private static MockHttpServletRequestBuilder postJson(String url, String body) {
        return post(url).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private static String registration(String email, String password, String role) {
        return """
                {"firstName": "Ada", "lastName": "Lovelace", "email": "%s", "password": "%s", "role": "%s"}
                """.formatted(email, password, role);
    }

    @Test
    void registerIsPublicAndNeverReturnsThePassword() throws Exception {
        when(registerAccount.register("Ada", "Lovelace", "ada@example.org", "correct horse", Role.LEARNER))
                .thenReturn(ADA);

        mockMvc.perform(postJson("/api/auth/register", registration("ada@example.org", "correct horse", "LEARNER")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.email").value("ada@example.org"))
                .andExpect(jsonPath("$.role").value("LEARNER"))
                .andExpect(content().string(not(containsString("secret-hash"))));
    }

    @ParameterizedTest
    @ValueSource(strings = {"short", "        ",
            "éééééééééééééééééééééééééééééééééééééé" /* 38 caractères mais 76 octets */})
    void registerRefusesAnUnusablePassword(String password) throws Exception {
        mockMvc.perform(postJson("/api/auth/register", registration("ada@example.org", password, "LEARNER")))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(registerAccount);
    }

    @Test
    void registerRefusesAnInvalidEmailOrRole() throws Exception {
        mockMvc.perform(postJson("/api/auth/register", registration("not-an-email", "correct horse", "LEARNER")))
                .andExpect(status().isBadRequest());
        mockMvc.perform(postJson("/api/auth/register", registration("ada@example.org", "correct horse", "KING")))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(registerAccount);
    }

    @Test
    void registerAsAdminIsBadRequest() throws Exception {
        when(registerAccount.register(any(), any(), any(), any(), any())).thenThrow(new RoleNotAllowedException(Role.ADMIN));

        mockMvc.perform(postJson("/api/auth/register", registration("eve@example.org", "correct horse", "ADMIN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Role ADMIN cannot be chosen at registration"));
    }

    @Test
    void registerWithAUsedEmailIsConflict() throws Exception {
        when(registerAccount.register(any(), any(), any(), any(), any())).thenThrow(new EmailAlreadyUsedException());

        mockMvc.perform(postJson("/api/auth/register", registration("ada@example.org", "correct horse", "LEARNER")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("An account already exists with this email"));
    }

    @Test
    void loginReturnsTheTokenAndTheUser() throws Exception {
        when(logIn.logIn("ada@example.org", "correct horse"))
                .thenReturn(new LogIn.Session(ADA, new AccessToken("abc", Instant.parse("2027-01-01T10:00:00Z"))));

        mockMvc.perform(postJson("/api/auth/login", """
                        {"email": "ada@example.org", "password": "correct horse"}"""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("abc"))
                .andExpect(jsonPath("$.expiresAt").value("2027-01-01T10:00:00Z"))
                .andExpect(jsonPath("$.user.firstName").value("Ada"))
                .andExpect(content().string(not(containsString("secret-hash"))));
    }

    @Test
    void loginWithWrongCredentialsIsUnauthorized() throws Exception {
        when(logIn.logIn(any(), any())).thenThrow(new InvalidCredentialsException());

        mockMvc.perform(postJson("/api/auth/login", """
                        {"email": "ada@example.org", "password": "wrong"}"""))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Invalid email or password"));
    }
}
