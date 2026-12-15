package com.brainy.backend.domain.port;

import com.brainy.backend.domain.model.Skill;

import java.util.List;

public interface SkillRepository {
    List<Skill> findByDomainId(Long domainId);
}
