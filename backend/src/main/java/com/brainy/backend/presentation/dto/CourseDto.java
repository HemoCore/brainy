package com.brainy.backend.presentation.dto;

import com.brainy.backend.domain.model.Course;

public record CourseDto(Long id, String title, String content, Long skillId) {

    public static CourseDto from(Course course) {
        return new CourseDto(course.id(), course.title(), course.content(), course.skillId());
    }
}
