package com.brainy.backend.domain.port;

import com.brainy.backend.domain.model.User;

import java.util.Optional;

public interface UserRepository {

    Optional<User> findById(Long id);

    User save(User user);
}
