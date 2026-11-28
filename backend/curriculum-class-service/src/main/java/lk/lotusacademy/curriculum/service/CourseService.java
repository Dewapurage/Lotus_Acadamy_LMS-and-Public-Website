package lk.lotusacademy.curriculum.service;

import lk.lotusacademy.curriculum.dto.CourseDto;
import lk.lotusacademy.curriculum.dto.CourseModuleDto;
import lk.lotusacademy.curriculum.dto.LessonDto;
import lk.lotusacademy.curriculum.entity.CourseEntity;
import lk.lotusacademy.curriculum.entity.CourseModuleEntity;
import lk.lotusacademy.curriculum.entity.LessonEntity;
import lk.lotusacademy.curriculum.repository.CourseModuleRepository;
import lk.lotusacademy.curriculum.repository.CourseRepository;
import lk.lotusacademy.curriculum.repository.LessonRepository;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final CourseModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;

    @Transactional(readOnly = true)
    public List<CourseDto> getAllActiveCourses(String languageId) {
        List<CourseEntity> courses = (languageId != null && !languageId.isBlank())
                ? courseRepository.findByLanguageIdAndIsActiveTrue(languageId)
                : courseRepository.findByIsActiveTrue();
        return courses.stream().map(this::mapToCourseDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CourseDto getCourseById(String id) {
        return courseRepository.findById(id)
                .map(this::mapToCourseDto)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<CourseModuleDto> getCourseCurriculum(String courseId) {
        if (!courseRepository.existsById(courseId)) {
            throw new ResourceNotFoundException("Course not found: " + courseId);
        }

        List<CourseModuleEntity> modules = moduleRepository.findByCourseIdOrderByOrderIndexAsc(courseId);
        return modules.stream().map(module -> {
            List<LessonEntity> lessons = lessonRepository.findByModuleIdOrderByOrderIndexAsc(module.getId());
            List<LessonDto> lessonDtos = lessons.stream().map(this::mapToLessonDto).collect(Collectors.toList());

            return CourseModuleDto.builder()
                    .id(module.getId())
                    .courseId(module.getCourseId())
                    .title(module.getTitle())
                    .description(module.getDescription())
                    .orderIndex(module.getOrderIndex())
                    .lessons(lessonDtos)
                    .createdAt(module.getCreatedAt())
                    .build();
        }).collect(Collectors.toList());
    }

    @Transactional
    public CourseDto saveCourse(CourseDto dto) {
        CourseEntity entity = CourseEntity.builder()
                .id(dto.getId().toUpperCase().trim())
                .languageId(dto.getLanguageId().toLowerCase().trim())
                .name(dto.getName())
                .level(dto.getLevel().toUpperCase().trim())
                .description(dto.getDescription())
                .durationWeeks(dto.getDurationWeeks())
                .feeAmount(dto.getFeeAmount())
                .syllabus(dto.getSyllabus())
                .prerequisites(dto.getPrerequisites())
                .thumbnailUrl(dto.getThumbnailUrl())
                .isActive(dto.getIsActive() != null ? dto.getIsActive() : true)
                .build();
        return mapToCourseDto(courseRepository.save(entity));
    }

    @Transactional
    public CourseModuleDto addModule(String courseId, CourseModuleDto dto) {
        if (!courseRepository.existsById(courseId)) {
            throw new ResourceNotFoundException("Course not found: " + courseId);
        }

        CourseModuleEntity module = CourseModuleEntity.builder()
                .courseId(courseId)
                .title(dto.getTitle())
                .description(dto.getDescription())
                .orderIndex(dto.getOrderIndex() != null ? dto.getOrderIndex() : 0)
                .build();
        CourseModuleEntity saved = moduleRepository.save(module);

        return CourseModuleDto.builder()
                .id(saved.getId())
                .courseId(saved.getCourseId())
                .title(saved.getTitle())
                .description(saved.getDescription())
                .orderIndex(saved.getOrderIndex())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    @Transactional
    public LessonDto addLesson(UUID moduleId, LessonDto dto) {
        if (!moduleRepository.existsById(moduleId)) {
            throw new ResourceNotFoundException("Module not found: " + moduleId);
        }

        LessonEntity lesson = LessonEntity.builder()
                .moduleId(moduleId)
                .title(dto.getTitle())
                .orderIndex(dto.getOrderIndex() != null ? dto.getOrderIndex() : 0)
                .contentType(dto.getContentType() != null ? dto.getContentType() : "ARTICLE")
                .contentUrl(dto.getContentUrl())
                .durationMinutes(dto.getDurationMinutes() != null ? dto.getDurationMinutes() : 45)
                .isPublished(dto.getIsPublished() != null ? dto.getIsPublished() : true)
                .build();
        return mapToLessonDto(lessonRepository.save(lesson));
    }

    private CourseDto mapToCourseDto(CourseEntity entity) {
        return CourseDto.builder()
                .id(entity.getId())
                .languageId(entity.getLanguageId())
                .name(entity.getName())
                .level(entity.getLevel())
                .description(entity.getDescription())
                .durationWeeks(entity.getDurationWeeks())
                .feeAmount(entity.getFeeAmount())
                .syllabus(entity.getSyllabus())
                .prerequisites(entity.getPrerequisites())
                .thumbnailUrl(entity.getThumbnailUrl())
                .isActive(entity.getIsActive())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    private LessonDto mapToLessonDto(LessonEntity entity) {
        return LessonDto.builder()
                .id(entity.getId())
                .moduleId(entity.getModuleId())
                .title(entity.getTitle())
                .orderIndex(entity.getOrderIndex())
                .contentType(entity.getContentType())
                .contentUrl(entity.getContentUrl())
                .durationMinutes(entity.getDurationMinutes())
                .isPublished(entity.getIsPublished())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
