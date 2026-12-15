package com.brainy.backend.infrastructure.persistence.springdata;

import com.brainy.backend.infrastructure.persistence.entity.DomainEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataDomainRepository extends JpaRepository<DomainEntity, Long> {
}
