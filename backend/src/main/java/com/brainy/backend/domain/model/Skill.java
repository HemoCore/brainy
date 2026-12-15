package com.brainy.backend.domain.model;

import java.util.Set;

public record Skill(Long id, String name, String description, Long domainId, Set<Long> prerequisiteIds) {
}
