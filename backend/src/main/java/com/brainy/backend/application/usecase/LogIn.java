package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.InvalidCredentialsException;
import com.brainy.backend.domain.model.AccessToken;
import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.port.AccountRepository;
import com.brainy.backend.domain.port.PasswordHasher;
import com.brainy.backend.domain.port.TokenIssuer;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class LogIn {

    /** Utilisateur connecté et token à renvoyer à chaque appel. */
    public record Session(Account account, AccessToken token) {
    }

    private final AccountRepository accountRepository;
    private final PasswordHasher passwordHasher;
    private final TokenIssuer tokenIssuer;
    private final String unknownAccountHash;

    public LogIn(AccountRepository accountRepository, PasswordHasher passwordHasher, TokenIssuer tokenIssuer) {
        this.accountRepository = accountRepository;
        this.passwordHasher = passwordHasher;
        this.tokenIssuer = tokenIssuer;
        this.unknownAccountHash = passwordHasher.hash("unknown account");
    }

    public Session logIn(String email, String rawPassword) {
        Optional<Account> account = accountRepository.findByEmail(Account.normalizeEmail(email));
        // Le mot de passe est vérifié même si l'email est inconnu : sinon le temps de réponse le révélerait.
        String hash = account.map(Account::passwordHash).orElse(unknownAccountHash);
        boolean passwordMatches = passwordHasher.matches(rawPassword, hash);

        return account.filter(found -> passwordMatches)
                .map(found -> new Session(found, tokenIssuer.issueFor(found)))
                .orElseThrow(InvalidCredentialsException::new);
    }
}
