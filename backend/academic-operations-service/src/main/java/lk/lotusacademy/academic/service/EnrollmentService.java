package lk.lotusacademy.academic.service;

import lk.lotusacademy.academic.dto.EnrollmentDto;
import lk.lotusacademy.academic.entity.EnrollmentEntity;
import lk.lotusacademy.academic.repository.EnrollmentRepository;
import lk.lotusacademy.shared.enums.EnrollmentStatus;
import lk.lotusacademy.shared.exception.BadRequestException;
import lk.lotusacademy.shared.exception.ConflictException;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private static final int MAX_COHORT_CAPACITY = 15;

    @Transactional
    public EnrollmentDto enrollScholar(UUID studentId, String classId, String notes) {
        if (enrollmentRepository.findByStudentIdAndClassId(studentId, classId).isPresent()) {
            throw new ConflictException("Scholar is already enrolled in class: " + classId);
        }

        long activeCount = enrollmentRepository.countByClassIdAndStatus(classId, EnrollmentStatus.ACTIVE);
        EnrollmentStatus initialStatus = (activeCount >= MAX_COHORT_CAPACITY)
                ? EnrollmentStatus.WAITLISTED
                : EnrollmentStatus.PENDING;

        EnrollmentEntity entity = EnrollmentEntity.builder()
                .studentId(studentId)
                .classId(classId)
                .status(initialStatus)
                .notes(notes)
                .tuitionPaid(false)
                .build();

        return mapToDto(enrollmentRepository.save(entity));
    }

    @Transactional
    public EnrollmentDto updateStatus(UUID enrollmentId, EnrollmentStatus newStatus, Boolean tuitionPaid) {
        EnrollmentEntity entity = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found: " + enrollmentId));

        if (newStatus == EnrollmentStatus.ACTIVE) {
            long activeCount = enrollmentRepository.countByClassIdAndStatus(entity.getClassId(), EnrollmentStatus.ACTIVE);
            if (activeCount >= MAX_COHORT_CAPACITY) {
                throw new BadRequestException("Cannot activate enrollment: Class has reached maximum capacity of " + MAX_COHORT_CAPACITY + " scholars.");
            }
        }

        entity.setStatus(newStatus);
        if (tuitionPaid != null) {
            entity.setTuitionPaid(tuitionPaid);
        }

        return mapToDto(enrollmentRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> getStudentEnrollments(UUID studentId) {
        return enrollmentRepository.findByStudentId(studentId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> getClassEnrollments(String classId) {
        return enrollmentRepository.findByClassId(classId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private EnrollmentDto mapToDto(EnrollmentEntity entity) {
        return EnrollmentDto.builder()
                .id(entity.getId())
                .studentId(entity.getStudentId())
                .classId(entity.getClassId())
                .status(entity.getStatus())
                .tuitionPaid(entity.getTuitionPaid())
                .notes(entity.getNotes())
                .enrolledAt(entity.getEnrolledAt())
                .build();
    }
}
