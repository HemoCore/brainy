package com.brainy.backend.domain.port;

import com.brainy.backend.domain.model.Domain;

import java.util.List;

public interface DomainRepository {

    List<Domain> findAll();

    boolean existsById(Long id);
}
