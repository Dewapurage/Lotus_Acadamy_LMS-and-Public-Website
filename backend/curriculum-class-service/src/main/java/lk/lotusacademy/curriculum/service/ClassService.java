package lk.lotusacademy.curriculum.service;

import lk.lotusacademy.curriculum.dto.ClassDto;
import lk.lotusacademy.curriculum.entity.ClassEntity;
import lk.lotusacademy.curriculum.repository.ClassRepository;
import lk.lotusacademy.curriculum.repository.CourseRepository;
import lk.lotusacademy.shared.enums.ClassStatus;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ClassService {

    private final ClassRepository classRepository;
    private final CourseRepository courseRepository;

    @Transactional(readOnly = true)
    public List<ClassDto> getAllClasses(String courseId, UUID lecturerId, ClassStatus status) {
        List<ClassEntity> list;
        if (courseId != null && !courseId.isBlank()) {
            list = classRepository.findByCourseId(courseId);
        } else if (lecturerId != null) {
            list = classRepository.findByLecturerId(lecturerId);
        } else if (status != null) {
            list = classRepository.findByStatus(status);
        } else {
            list = classRepository.findAll();
        }
        return list.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ClassDto getClassById(String id) {
        return classRepository.findById(id)
                .map(this::mapToDto)
                .orElseThrow(() -> new ResourceNotFoundException("Cohort class not found with id: " + id));
    }

    @Transactional
    public ClassDto createClass(ClassDto dto) {
        if (!courseRepository.existsById(dto.getCourseId())) {
            throw new ResourceNotFoundException("Course not found: " + dto.getCourseId());
        }

        // Academy Quality Rule: Cap class capacity at 15 scholars
        int capacity = (dto.getCapacity() != null && dto.getCapacity() > 0 && dto.getCapacity() <= 15)
                ? dto.getCapacity() : 15;

        ClassEntity entity = ClassEntity.builder()
                .id(dto.getId().toUpperCase().trim())
                .courseId(dto.getCourseId().toUpperCase().trim())
                .lecturerId(dto.getLecturerId())
                .name(dto.getName())
                .capacity(capacity)
                .studyMode(dto.getStudyMode())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .status(dto.getStatus() != null ? dto.getStatus() : ClassStatus.SCHEDULED)
                .build();

        return mapToDto(classRepository.save(entity));
    }

    @Transactional
    public ClassDto updateClassStatus(String id, ClassStatus newStatus) {
        ClassEntity entity = classRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cohort class not found: " + id));
        entity.setStatus(newStatus);
        return mapToDto(classRepository.save(entity));
    }

    private ClassDto mapToDto(ClassEntity entity) {
        return ClassDto.builder()
                .id(entity.getId())
                .courseId(entity.getCourseId())
                .lecturerId(entity.getLecturerId())
                .name(entity.getName())
                .capacity(entity.getCapacity())
                .studyMode(entity.getStudyMode())
                .startDate(entity.getStartDate())
                .endDate(entity.getEndDate())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
