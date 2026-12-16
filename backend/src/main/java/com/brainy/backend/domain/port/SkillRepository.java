package com.brainy.backend.domain.port;

import com.brainy.backend.domain.model.Skill;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface SkillRepository {

    List<Skill> findByDomainId(Long domainId);

    List<Skill> findAllById(Collection<Long> ids);

    Optional<Skill> findById(Long id);

    /** Toutes les compétences, pour parcourir le graphe des prérequis. */
    List<Skill> findAll();
}
