package com.brainy.backend.infrastructure.persistence.adapter;

import com.brainy.backend.domain.model.Goal;
import com.brainy.backend.domain.port.GoalRepository;
import com.brainy.backend.infrastructure.persistence.entity.GoalEntity;
import com.brainy.backend.infrastructure.persistence.entity.SkillEntity;
import com.brainy.backend.infrastructure.persistence.entity.UserEntity;
import com.brainy.backend.infrastructure.persistence.springdata.SpringDataGoalRepository;
import com.brainy.backend.infrastructure.persistence.springdata.SpringDataSkillRepository;
import com.brainy.backend.infrastructure.persistence.springdata.SpringDataUserRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
@Transactional(readOnly = true)
public class JpaGoalRepository implements GoalRepository {

    private final SpringDataGoalRepository springData;
    private final SpringDataUserRepository userSpringData;
    private final SpringDataSkillRepository skillSpringData;

    public JpaGoalRepository(SpringDataGoalRepository springData,
                             SpringDataUserRepository userSpringData,
                             SpringDataSkillRepository skillSpringData) {
        this.springData = springData;
        this.userSpringData = userSpringData;
        this.skillSpringData = skillSpringData;
    }

    @Override
    public Optional<Goal> findByUserId(Long userId) {
        return springData.findByUserId(userId).map(this::toDomain);
    }

    @Override
    @Transactional
    public Goal save(Goal goal) {
        SkillEntity skill = skillSpringData.getReferenceById(goal.skillId());
        GoalEntity entity = springData.findByUserId(goal.userId())
                .map(existing -> {
                    existing.changeSkill(skill);
                    return existing;
                })
                .orElseGet(() -> {
                    UserEntity user = userSpringData.getReferenceById(goal.userId());
                    return springData.save(new GoalEntity(user, skill));
                });
        return toDomain(entity);
    }

    private Goal toDomain(GoalEntity entity) {
        return new Goal(entity.getUser().getId(), entity.getSkill().getId());
    }
}
