package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.InvalidCredentialsException;
import com.brainy.backend.domain.model.AccessToken;
import com.brainy.backend.domain.model.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LogInTest {

    private final InMemoryRepositories.Accounts accounts = new InMemoryRepositories.Accounts();
    private final LogIn logIn = new LogIn(accounts, new PlainPasswordHasher(),
            account -> new AccessToken("token-of-" + account.id(), Instant.EPOCH));

    @BeforeEach
    void register() {
        new RegisterAccount(accounts, new PlainPasswordHasher())
                .register("Ada", "Lovelace", "ada@example.org", "correct horse", Role.LEARNER);
    }

    @Test
    void returnsATokenForTheAccount() {
        LogIn.Session session = logIn.logIn(" ADA@example.org ", "correct horse");

        assertThat(session.account().firstName()).isEqualTo("Ada");
        assertThat(session.token().value()).isEqualTo("token-of-1");
    }

    @Test
    void doesNotRevealWhetherTheEmailExists() {
        assertThatThrownBy(() -> logIn.logIn("ada@example.org", "wrong"))
                .isInstanceOf(InvalidCredentialsException.class).hasMessage("Invalid email or password");
        assertThatThrownBy(() -> logIn.logIn("nobody@example.org", "correct horse"))
                .isInstanceOf(InvalidCredentialsException.class).hasMessage("Invalid email or password");
    }

    @Test
    void refusesAnUnknownEmailEvenWithTheFallbackPassword() {
        assertThatThrownBy(() -> logIn.logIn("nobody@example.org", "unknown account"))
                .isInstanceOf(InvalidCredentialsException.class);
    }
}
