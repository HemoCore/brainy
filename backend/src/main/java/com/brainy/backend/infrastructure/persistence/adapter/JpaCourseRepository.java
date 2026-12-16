package com.brainy.backend.infrastructure.persistence.adapter;

import com.brainy.backend.domain.model.Course;
import com.brainy.backend.domain.port.CourseRepository;
import com.brainy.backend.infrastructure.persistence.entity.CourseEntity;
import com.brainy.backend.infrastructure.persistence.springdata.SpringDataCourseRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
@Transactional(readOnly = true)
public class JpaCourseRepository implements CourseRepository {

    private final SpringDataCourseRepository springData;

    public JpaCourseRepository(SpringDataCourseRepository springData) {
        this.springData = springData;
    }

    @Override
    public List<Course> findBySkillId(Long skillId) {
        return springData.findBySkillIdOrderByTitleAsc(skillId).stream()
                .map(this::toDomain)
                .toList();
    }

    @Override
    public Optional<Course> findById(Long id) {
        return springData.findById(id).map(this::toDomain);
    }

    private Course toDomain(CourseEntity entity) {
        return new Course(
                entity.getId(),
                entity.getTitle(),
                entity.getContent(),
                entity.getSkill().getId()
        );
    }
}
