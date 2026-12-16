package com.brainy.backend.domain.port;

import com.brainy.backend.domain.model.Course;

import java.util.List;
import java.util.Optional;

public interface CourseRepository {

    List<Course> findBySkillId(Long skillId);

    Optional<Course> findById(Long id);
}
