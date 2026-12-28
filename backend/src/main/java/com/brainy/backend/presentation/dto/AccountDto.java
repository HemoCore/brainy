package com.brainy.backend.presentation.dto;

import com.brainy.backend.domain.model.Account;
import com.brainy.backend.domain.model.Role;

public record AccountDto(Long id, String firstName, String lastName, String email, Role role) {

    public static AccountDto from(Account account) {
        return new AccountDto(account.id(), account.firstName(), account.lastName(), account.email(), account.role());
    }
}
