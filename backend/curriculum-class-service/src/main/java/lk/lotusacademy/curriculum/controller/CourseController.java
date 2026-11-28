package lk.lotusacademy.curriculum.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.curriculum.dto.CourseDto;
import lk.lotusacademy.curriculum.dto.CourseModuleDto;
import lk.lotusacademy.curriculum.dto.LessonDto;
import lk.lotusacademy.curriculum.service.CourseService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CourseDto>>> getAllCourses(
            @RequestParam(required = false) String languageId) {
        return ResponseEntity.ok(ApiResponse.success("Courses retrieved successfully",
                courseService.getAllActiveCourses(languageId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CourseDto>> getCourseById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Course retrieved", courseService.getCourseById(id)));
    }

    @GetMapping("/{id}/curriculum")
    public ResponseEntity<ApiResponse<List<CourseModuleDto>>> getCourseCurriculum(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Course curriculum modules retrieved",
                courseService.getCourseCurriculum(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CourseDto>> saveCourse(@Valid @RequestBody CourseDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Course saved successfully", courseService.saveCourse(dto)));
    }

    @PostMapping("/{id}/modules")
    @PreAuthorize("hasAnyRole('ADMIN', 'LECTURER')")
    public ResponseEntity<ApiResponse<CourseModuleDto>> addModule(
            @PathVariable String id,
            @Valid @RequestBody CourseModuleDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Module added to course", courseService.addModule(id, dto)));
    }

    @PostMapping("/modules/{moduleId}/lessons")
    @PreAuthorize("hasAnyRole('ADMIN', 'LECTURER')")
    public ResponseEntity<ApiResponse<LessonDto>> addLesson(
            @PathVariable UUID moduleId,
            @Valid @RequestBody LessonDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Lesson added to module", courseService.addLesson(moduleId, dto)));
    }
}
