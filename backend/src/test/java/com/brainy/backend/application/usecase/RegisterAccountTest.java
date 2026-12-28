package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.EmailAlreadyUsedException;
import com.brainy.backend.application.exception.RoleNotAllowedException;
import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.model.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RegisterAccountTest {

    private final InMemoryRepositories.Accounts accounts = new InMemoryRepositories.Accounts();
    private final RegisterAccount registerAccount = new RegisterAccount(accounts, new PlainPasswordHasher());

    @ParameterizedTest
    @EnumSource(names = {"LEARNER", "TRAINER"})
    void createsTheAccountWithAHashedPassword(Role role) {
        Account account = registerAccount.register(" Ada ", " Lovelace ", "Ada@Example.org", "correct horse", role);

        assertThat(account).isEqualTo(
                new Account(1L, "Ada", "Lovelace", "ada@example.org", "hashed:correct horse", role));
        assertThat(accounts.findByEmail("ada@example.org")).contains(account);
    }

    @Test
    void refusesTheAdminRole() {
        assertThatThrownBy(() -> registerAccount.register("Eve", "X", "eve@example.org", "password", Role.ADMIN))
                .isInstanceOf(RoleNotAllowedException.class);
        assertThat(accounts.existsByEmail("eve@example.org")).isFalse();
    }

    @Test
    void refusesAnEmailAlreadyUsedWhateverItsCase() {
        registerAccount.register("Ada", "Lovelace", "ada@example.org", "password", Role.LEARNER);

        assertThatThrownBy(() -> registerAccount.register("Eve", "X", "ADA@example.org", "other pass", Role.TRAINER))
                .isInstanceOf(EmailAlreadyUsedException.class);
        assertThat(accounts.findByEmail("ada@example.org")).map(Account::firstName).contains("Ada");
    }
}
