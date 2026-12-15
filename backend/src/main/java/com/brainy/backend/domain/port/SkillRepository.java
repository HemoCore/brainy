package com.brainy.backend.domain.port;

import com.brainy.backend.domain.model.Skill;

import java.util.Collection;
import java.util.List;

public interface SkillRepository {

    List<Skill> findByDomainId(Long domainId);

    List<Skill> findAllById(Collection<Long> ids);
}
