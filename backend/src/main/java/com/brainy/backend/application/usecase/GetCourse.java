package com.brainy.backend.application.usecase;

import com.brainy.backend.application.exception.ResourceNotFoundException;
import com.brainy.backend.domain.model.Course;
import com.brainy.backend.domain.port.CourseRepository;
import com.brainy.backend.domain.port.SkillRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GetCourse {

    private final CourseRepository courseRepository;
    private final SkillRepository skillRepository;

    public GetCourse(CourseRepository courseRepository, SkillRepository skillRepository) {
        this.courseRepository = courseRepository;
        this.skillRepository = skillRepository;
    }

    public List<Course> coursesOfSkill(Long skillId) {
        if (skillRepository.findById(skillId).isEmpty()) {
            throw new ResourceNotFoundException("Skill " + skillId + " not found");
        }
        return courseRepository.findBySkillId(skillId);
    }

    public Course course(Long courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course " + courseId + " not found"));
    }
}