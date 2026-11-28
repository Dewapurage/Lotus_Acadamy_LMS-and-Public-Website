package lk.lotusacademy.academic.service;

import lk.lotusacademy.academic.dto.AttendanceRecordDto;
import lk.lotusacademy.academic.entity.AttendanceRecordEntity;
import lk.lotusacademy.academic.entity.GradeProgressEntity;
import lk.lotusacademy.academic.entity.TimetableSessionEntity;
import lk.lotusacademy.academic.repository.AttendanceRecordRepository;
import lk.lotusacademy.academic.repository.GradeProgressRepository;
import lk.lotusacademy.academic.repository.TimetableSessionRepository;
import lk.lotusacademy.shared.enums.AttendanceStatus;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRecordRepository attendanceRepository;
    private final TimetableSessionRepository sessionRepository;
    private final GradeProgressRepository gradeProgressRepository;

    @Transactional
    public AttendanceRecordDto markAttendance(String sessionId, UUID studentId, AttendanceStatus status, UUID markedBy, String notes) {
        TimetableSessionEntity session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));

        AttendanceRecordEntity record = attendanceRepository.findBySessionIdAndStudentId(sessionId, studentId)
                .orElse(AttendanceRecordEntity.builder()
                        .sessionId(sessionId)
                        .studentId(studentId)
                        .build());

        record.setStatus(status);
        record.setMarkedBy(markedBy);
        record.setCorrectionNotes(notes);

        AttendanceRecordEntity saved = attendanceRepository.save(record);

        // Recalculate attendance percentage for scholar in this cohort
        updateScholarAttendanceProgress(studentId, session.getClassId());

        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public List<AttendanceRecordDto> getSessionAttendance(String sessionId) {
        return attendanceRepository.findBySessionId(sessionId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceRecordDto> getStudentAttendance(UUID studentId) {
        return attendanceRepository.findByStudentId(studentId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private void updateScholarAttendanceProgress(UUID studentId, String classId) {
        List<TimetableSessionEntity> sessions = sessionRepository.findByClassIdOrderBySessionDateAscStartTimeAsc(classId);
        if (sessions.isEmpty()) return;

        List<String> sessionIds = sessions.stream().map(TimetableSessionEntity::getId).collect(Collectors.toList());
        long presentCount = attendanceRepository.countBySessionIdInAndStudentIdAndStatus(sessionIds, studentId, AttendanceStatus.PRESENT);
        long lateCount = attendanceRepository.countBySessionIdInAndStudentIdAndStatus(sessionIds, studentId, AttendanceStatus.LATE);
        long totalAttended = presentCount + lateCount;

        BigDecimal percentage = BigDecimal.valueOf(totalAttended)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(sessions.size()), 2, RoundingMode.HALF_UP);

        GradeProgressEntity progress = gradeProgressRepository.findByStudentIdAndClassId(studentId, classId)
                .orElse(GradeProgressEntity.builder()
                        .studentId(studentId)
                        .classId(classId)
                        .build());

        progress.setAttendancePercentage(percentage);
        gradeProgressRepository.save(progress);
    }

    private AttendanceRecordDto mapToDto(AttendanceRecordEntity entity) {
        return AttendanceRecordDto.builder()
                .id(entity.getId())
                .sessionId(entity.getSessionId())
                .studentId(entity.getStudentId())
                .status(entity.getStatus())
                .markedAt(entity.getMarkedAt())
                .markedBy(entity.getMarkedBy())
                .correctionNotes(entity.getCorrectionNotes())
                .build();
    }
}
