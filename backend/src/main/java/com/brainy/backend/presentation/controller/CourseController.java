package com.brainy.backend.presentation.controller;

import com.brainy.backend.application.usecase.GetCourse;
import com.brainy.backend.presentation.dto.CourseDto;
import com.brainy.backend.presentation.dto.CourseSummaryDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CourseController {

    private final GetCourse getCourse;

    public CourseController(GetCourse getCourse) {
        this.getCourse = getCourse;
    }

    @GetMapping("/skills/{skillId}/courses")
    public List<CourseSummaryDto> getCoursesOfSkill(@PathVariable Long skillId) {
        return getCourse.coursesOfSkill(skillId).stream()
                .map(CourseSummaryDto::from)
                .toList();
    }

    @GetMapping("/courses/{id}")
    public CourseDto getCourse(@PathVariable Long id) {
        return CourseDto.from(getCourse.course(id));
    }
}
