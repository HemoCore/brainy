package com.brainy.backend.infrastructure.persistence.adapter;

import com.brainy.backend.domain.model.Skill;
import com.brainy.backend.domain.port.SkillRepository;
import com.brainy.backend.infrastructure.persistence.entity.SkillEntity;
import com.brainy.backend.infrastructure.persistence.springdata.SpringDataSkillRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Repository
@Transactional(readOnly = true)
public class JpaSkillRepository implements SkillRepository {

    private final SpringDataSkillRepository springData;

    public JpaSkillRepository(SpringDataSkillRepository springData) {
        this.springData = springData;
    }

    @Override
    public List<Skill> findByDomainId(Long domainId) {
        return springData.findByDomainIdOrderByNameAsc(domainId).stream()
                .map(this::toDomain)
                .toList();
    }

    @Override
    public List<Skill> findAllById(Collection<Long> ids) {
        return springData.findAllById(ids).stream()
                .map(this::toDomain)
                .toList();
    }

    @Override
    public Optional<Skill> findById(Long id) {
        return springData.findById(id).map(this::toDomain);
    }

    @Override
    public List<Skill> findAll() {
        return springData.findAll().stream()
                .map(this::toDomain)
                .toList();
    }

    private Skill toDomain(SkillEntity entity) {
        Set<Long> prerequisiteIds = entity.getPrerequisites().stream()
                .map(SkillEntity::getId)
                .collect(Collectors.toSet());
        return new Skill(
                entity.getId(),
                entity.getName(),
                entity.getDescription(),
                entity.getDomain().getId(),
                prerequisiteIds
        );
    }
}
