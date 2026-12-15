package com.brainy.backend.infrastructure.persistence.springdata;

import com.brainy.backend.infrastructure.persistence.entity.GoalEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SpringDataGoalRepository extends JpaRepository<GoalEntity, Long> {

    Optional<GoalEntity> findByUserId(Long userId);
}
