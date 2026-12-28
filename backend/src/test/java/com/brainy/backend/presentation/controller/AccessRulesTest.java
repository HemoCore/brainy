package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.usecase.GetCatalog;
import com.brainy.backend.application.usecase.GetProfile;
import com.brainy.backend.application.usecase.UpdateProfile;
import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.model.Role;
import com.brainy.backend.infrastructure.config.CorsConfig;
import com.brainy.backend.infrastructure.config.SecurityConfig;
import com.brainy.backend.infrastructure.security.JwtProperties;
import com.brainy.backend.infrastructure.security.JwtTokenIssuer;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import javax.crypto.spec.SecretKeySpec;
import java.time.Duration;
import java.time.Instant;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.security.oauth2.jwt.NimbusJwtEncoder.withSecretKey;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Règles d'accès vérifiées avec de vrais tokens signés. */
@WebMvcTest({ProfileController.class, CatalogController.class})
@Import({SecurityConfig.class, JwtTokenIssuer.class, CorsConfig.class})
class AccessRulesTest {

    private static final String LEARNER_URL = "/api/user/skills";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenIssuer tokenIssuer;

    @Autowired
    private JwtEncoder jwtEncoder;

    @MockitoBean
    private GetProfile getProfile;

    @MockitoBean
    private UpdateProfile updateProfile;

    @MockitoBean
    private GetCatalog getCatalog;

    private static Account account(Long id, Role role) {
        return new Account(id, "Ada", "Lovelace", "ada@example.org", "hash", role);
    }

    private static String bearer(JwtTokenIssuer issuer, Long id, Role role) {
        return "Bearer " + issuer.issueFor(account(id, role)).value();
    }

    @Test
    void theTokenIdentifiesTheUser() throws Exception {
        mockMvc.perform(get(LEARNER_URL).header(HttpHeaders.AUTHORIZATION, bearer(tokenIssuer, 42L, Role.LEARNER)))
                .andExpect(status().isOk());

        verify(getProfile).knownSkills(42L);
    }

    @ParameterizedTest
    @EnumSource(names = {"TRAINER", "ADMIN"})
    void learnerPagesAreForbiddenToOtherRoles(Role role) throws Exception {
        mockMvc.perform(get(LEARNER_URL).header(HttpHeaders.AUTHORIZATION, bearer(tokenIssuer, 42L, role)))
                .andExpect(status().isForbidden())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(403));
        verifyNoInteractions(getProfile);
    }

    @ParameterizedTest
    @EnumSource
    void theCatalogIsOpenToEveryRole(Role role) throws Exception {
        mockMvc.perform(get("/api/domains").header(HttpHeaders.AUTHORIZATION, bearer(tokenIssuer, 42L, role)))
                .andExpect(status().isOk());
    }

    /** Ces routes n'existent pas encore : 404 quand le rôle est accepté, 403 sinon. */
    @ParameterizedTest
    @CsvSource({
            "/api/admin/users,     ADMIN,   404", "/api/admin/users,     TRAINER, 403", "/api/admin/users,     LEARNER, 403",
            "/api/trainer/courses, TRAINER, 404", "/api/trainer/courses, ADMIN,   403", "/api/trainer/courses, LEARNER, 403"})
    void adminAndTrainerAreasAreReserved(String url, Role role, int expectedStatus) throws Exception {
        mockMvc.perform(get(url).header(HttpHeaders.AUTHORIZATION, bearer(tokenIssuer, 42L, role)))
                .andExpect(status().is(expectedStatus));
    }

    @Test
    void withoutTokenEverythingElseIsUnauthorized() throws Exception {
        for (String url : new String[]{LEARNER_URL, "/api/domains", "/api/admin/users", "/api/unknown"}) {
            mockMvc.perform(get(url))
                    .andExpect(status().isUnauthorized())
                    .andExpect(header().string(HttpHeaders.WWW_AUTHENTICATE, "Bearer"))
                    .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON));
        }
    }

    @Test
    void anExpiredTokenIsUnauthorized() throws Exception {
        // Au-delà des 60 secondes de tolérance de Spring Security sur les horloges.
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder().subject("42").claim("role", "LEARNER")
                .issuedAt(now.minus(Duration.ofHours(2))).expiresAt(now.minus(Duration.ofMinutes(5))).build();
        String expired = jwtEncoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();

        mockMvc.perform(get(LEARNER_URL).header(HttpHeaders.AUTHORIZATION, "Bearer " + expired))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("A valid access token is required"));
        verifyNoInteractions(getProfile);
    }

    @Test
    void aTokenSignedWithAnotherKeyIsUnauthorized() throws Exception {
        String otherSecret = "another-secret-of-at-least-32-characters";
        JwtTokenIssuer forger = new JwtTokenIssuer(
                withSecretKey(new SecretKeySpec(otherSecret.getBytes(), "HmacSHA256")).build(),
                new JwtProperties(otherSecret, Duration.ofHours(1)));

        mockMvc.perform(get(LEARNER_URL).header(HttpHeaders.AUTHORIZATION, bearer(forger, 42L, Role.LEARNER)))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(getProfile);
    }

    @Test
    void theBrowserPreflightIsAcceptedWithoutToken() throws Exception {
        mockMvc.perform(options(LEARNER_URL)
                        .header(HttpHeaders.ORIGIN, "http://localhost:4200")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "PUT")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:4200"));
    }

    /** Sans cet en-tête, le navigateur cacherait le 401 au front, qui croirait à une panne réseau. */
    @Test
    void refusalsAreReadableByTheFrontEnd() throws Exception {
        mockMvc.perform(get(LEARNER_URL).header(HttpHeaders.ORIGIN, "http://localhost:4200"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:4200"));
        mockMvc.perform(get(LEARNER_URL).header(HttpHeaders.ORIGIN, "http://localhost:4200")
                        .header(HttpHeaders.AUTHORIZATION, bearer(tokenIssuer, 42L, Role.TRAINER)))
                .andExpect(status().isForbidden())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:4200"));
    }
}
