package com.brainy.backend.infrastructure.persistence.adapter;

import com.brainy.backend.domain.model.Domain;
import com.brainy.backend.domain.port.DomainRepository;
import com.brainy.backend.infrastructure.persistence.entity.DomainEntity;
import com.brainy.backend.infrastructure.persistence.springdata.SpringDataDomainRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
@Transactional(readOnly = true)
public class JpaDomainRepository implements DomainRepository {

    private final SpringDataDomainRepository springData;

    public JpaDomainRepository(SpringDataDomainRepository springData) {
        this.springData = springData;
    }

    @Override
    public List<Domain> findAll() {
        return springData.findAll(Sort.by("name")).stream()
                .map(this::toDomain)
                .toList();
    }

    @Override
    public boolean existsById(Long id) {
        return springData.existsById(id);
    }

    private Domain toDomain(DomainEntity entity) {
        return new Domain(entity.getId(), entity.getName());
    }
}
