package com.brainy.backend.infrastructure.persistence.springdata;

import com.brainy.backend.infrastructure.persistence.entity.SkillEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SpringDataSkillRepository extends JpaRepository<SkillEntity, Long> {

    List<SkillEntity> findByDomainIdOrderByNameAsc(Long domainId);
}
