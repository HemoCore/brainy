package com.brainy.backend.infrastructure.persistence.adapter;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.User;
import com.brainy.backend.domain.port.UserRepository;
import com.brainy.backend.infrastructure.persistence.entity.SkillEntity;
import com.brainy.backend.infrastructure.persistence.entity.UserEntity;
import com.brainy.backend.infrastructure.persistence.springdata.SpringDataSkillRepository;
import com.brainy.backend.infrastructure.persistence.springdata.SpringDataUserRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Repository
@Transactional(readOnly = true)
public class JpaUserRepository implements UserRepository {

    private final SpringDataUserRepository springData;
    private final SpringDataSkillRepository skillSpringData;

    public JpaUserRepository(SpringDataUserRepository springData, SpringDataSkillRepository skillSpringData) {
        this.springData = springData;
        this.skillSpringData = skillSpringData;
    }

    @Override
    public Optional<User> findById(Long id) {
        return springData.findById(id).map(this::toDomain);
    }

    @Override
    @Transactional
    public User save(User user) {
        UserEntity entity = springData.findById(user.id())
                .orElseThrow(() -> new ResourceNotFoundException("User " + user.id() + " not found"));
        Set<SkillEntity> knownSkills = new HashSet<>(skillSpringData.findAllById(user.knownSkillIds()));
        entity.replaceKnownSkills(knownSkills);
        return toDomain(entity);
    }

    private User toDomain(UserEntity entity) {
        Set<Long> knownSkillIds = entity.getKnownSkills().stream()
                .map(SkillEntity::getId)
                .collect(Collectors.toSet());
        return new User(entity.getId(), entity.getFirstName() + " " + entity.getLastName(), knownSkillIds);
    }
}
