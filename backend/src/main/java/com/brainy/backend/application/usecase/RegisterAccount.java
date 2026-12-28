package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.EmailAlreadyUsedException;
import com.brainy.backend.application.exception.RoleNotAllowedException;
import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.model.Role;
import com.brainy.backend.domain.port.AccountRepository;
import com.brainy.backend.domain.port.PasswordHasher;
import org.springframework.stereotype.Service;

@Service
public class RegisterAccount {

    private final AccountRepository accountRepository;
    private final PasswordHasher passwordHasher;

    public RegisterAccount(AccountRepository accountRepository, PasswordHasher passwordHasher) {
        this.accountRepository = accountRepository;
        this.passwordHasher = passwordHasher;
    }

    public Account register(String firstName, String lastName, String email, String rawPassword, Role role) {
        if (!role.canSelfRegister()) {
            throw new RoleNotAllowedException(role);
        }
        if (accountRepository.existsByEmail(Account.normalizeEmail(email))) {
            throw new EmailAlreadyUsedException();
        }
        return accountRepository.create(new Account(
                null, firstName.strip(), lastName.strip(), email, passwordHasher.hash(rawPassword), role));
    }
}
