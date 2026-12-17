package com.brainy.backend.presentation.dto;

import com.brainy.backend.domain.model.Course;

public record CourseSummaryDto(Long id, String title) {

    public static CourseSummaryDto from(Course course) {
        return new CourseSummaryDto(course.id(), course.title());
    }
}