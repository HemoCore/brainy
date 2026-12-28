package com.brainy.backend.domain.port;

import com.brainy.backend.domain.model.AccessToken;
import com.brainy.backend.domain.model.Account;

public interface TokenIssuer {

    AccessToken issueFor(Account account);
}
