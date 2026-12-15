package com.brainy.backend.presentation.dto;

import com.brainy.backend.domain.model.Domain;

public record DomainDto(Long id, String name) {

    public static DomainDto from(Domain domain) {
        return new DomainDto(domain.id(), domain.name());
    }
}
