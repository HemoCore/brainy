package com.brainy.backend.infrastructure.persistence.adapter;

import com.brainy.backend.application.exception.EmailAlreadyUsedException;
import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.model.Role;
import com.brainy.backend.domain.port.AccountRepository;
import com.brainy.backend.domain.port.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Nécessite la base PostgreSQL ; chaque test est annulé à la fin (@Transactional). */
@SpringBootTest
@Transactional
class JpaAccountRepositoryTest {

    private static final Account ADA =
            new Account(null, "Ada", "Lovelace", "ada@jpa-account-test.local", "hash", Role.TRAINER);

    @Autowired
    private AccountRepository accounts;

    @Autowired
    private UserRepository users;

    @Test
    void createdAccountIsAlsoALearningProfile() {
        Account created = accounts.create(ADA);

        assertThat(accounts.findByEmail(ADA.email())).contains(created);
        assertThat(users.findById(created.id())).hasValueSatisfying(user -> {
            assertThat(user.name()).isEqualTo("Ada Lovelace");
            assertThat(user.knownSkillIds()).isEmpty();
        });
    }

    /** Sans passer par existsByEmail, comme deux inscriptions simultanées. */
    @Test
    void theDatabaseRefusesADuplicateEmail() {
        accounts.create(ADA);

        assertThatThrownBy(() -> accounts.create(ADA)).isInstanceOf(EmailAlreadyUsedException.class);
    }
}
