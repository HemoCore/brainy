package com.brainy.backend.domain.port;

import com.brainy.backend.domain.model.Account;

import java.util.Optional;

public interface AccountRepository {

    boolean existsByEmail(String email);

    Optional<Account> findByEmail(String email);

    /** Enregistre un nouveau compte et le renvoie avec son id. */
    Account create(Account account);
}
