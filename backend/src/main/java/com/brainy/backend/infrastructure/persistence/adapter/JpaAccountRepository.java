package com.brainy.backend.infrastructure.persistence.adapter;

import com.brainy.backend.application.exception.EmailAlreadyUsedException;
import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.port.AccountRepository;
import com.brainy.backend.infrastructure.persistence.entity.UserEntity;
import com.brainy.backend.infrastructure.persistence.springdata.SpringDataUserRepository;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class JpaAccountRepository implements AccountRepository {

    private static final String EMAIL_CONSTRAINT = "uk_app_user_email";

    private final SpringDataUserRepository springData;

    public JpaAccountRepository(SpringDataUserRepository springData) {
        this.springData = springData;
    }

    @Override
    public boolean existsByEmail(String email) {
        return springData.existsByEmail(email);
    }

    @Override
    public Optional<Account> findByEmail(String email) {
        return springData.findByEmail(email).map(this::toDomain);
    }

    @Override
    public Account create(Account account) {
        UserEntity entity = new UserEntity(account.firstName(), account.lastName(), account.email(),
                account.passwordHash(), account.role());
        try {
            return toDomain(springData.saveAndFlush(entity));
        } catch (DataIntegrityViolationException exception) {
            // Deux inscriptions simultanées avec le même email : la contrainte unique tranche.
            if (exception.getCause() instanceof ConstraintViolationException violation
                    && EMAIL_CONSTRAINT.equals(violation.getConstraintName())) {
                throw new EmailAlreadyUsedException();
            }
            throw exception;
        }
    }

    private Account toDomain(UserEntity entity) {
        return new Account(entity.getId(), entity.getFirstName(), entity.getLastName(), entity.getEmail(),
                entity.getPasswordHash(), entity.getRole());
    }
}
