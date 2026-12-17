package com.brainy.backend.infrastructure.persistence.springdata;

import com.brainy.backend.infrastructure.persistence.entity.CourseEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SpringDataCourseRepository extends JpaRepository<CourseEntity, Long> {

    List<CourseEntity> findBySkillIdOrderByTitleAsc(Long skillId);
}
