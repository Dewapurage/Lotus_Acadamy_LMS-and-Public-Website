package lk.lotusacademy.academic.service;

import lk.lotusacademy.academic.dto.TimetableSessionDto;
import lk.lotusacademy.academic.entity.TimetableSessionEntity;
import lk.lotusacademy.academic.repository.TimetableSessionRepository;
import lk.lotusacademy.shared.exception.BadRequestException;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TimetableService {

    private final TimetableSessionRepository sessionRepository;

    @Transactional
    public TimetableSessionDto scheduleSession(TimetableSessionDto dto) {
        if (dto.getStartTime().isAfter(dto.getEndTime()) || dto.getStartTime().equals(dto.getEndTime())) {
            throw new BadRequestException("Session start time must be before end time.");
        }

        // Conflict check: Ensure lecturer is not booked simultaneously
        boolean hasConflict = sessionRepository.hasLecturerConflict(
                dto.getLecturerId(),
                dto.getSessionDate(),
                dto.getStartTime(),
                dto.getEndTime(),
                dto.getId()
        );

        if (hasConflict) {
            throw new BadRequestException("Lecturer schedule conflict: The lecturer already has an active session scheduled during this time window.");
        }

        String sessionId = (dto.getId() != null && !dto.getId().isBlank())
                ? dto.getId()
                : "SES-" + dto.getClassId() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        TimetableSessionEntity entity = TimetableSessionEntity.builder()
                .id(sessionId)
                .classId(dto.getClassId())
                .lecturerId(dto.getLecturerId())
                .title(dto.getTitle())
                .sessionDate(dto.getSessionDate())
                .startTime(dto.getStartTime())
                .endTime(dto.getEndTime())
                .timezone(dto.getTimezone() != null ? dto.getTimezone() : "Asia/Colombo")
                .studyMode(dto.getStudyMode())
                .roomOrLink(dto.getRoomOrLink())
                .isCancelled(false)
                .build();

        return mapToDto(sessionRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<TimetableSessionDto> getSessionsByClass(String classId) {
        return sessionRepository.findByClassIdOrderBySessionDateAscStartTimeAsc(classId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TimetableSessionDto> getSessionsByLecturer(UUID lecturerId, LocalDate date) {
        return sessionRepository.findByLecturerIdAndSessionDate(lecturerId, date).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public TimetableSessionDto cancelSession(String sessionId, String reason) {
        TimetableSessionEntity entity = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));

        entity.setIsCancelled(true);
        entity.setCancellationReason(reason);
        return mapToDto(sessionRepository.save(entity));
    }

    private TimetableSessionDto mapToDto(TimetableSessionEntity entity) {
        return TimetableSessionDto.builder()
                .id(entity.getId())
                .classId(entity.getClassId())
                .lecturerId(entity.getLecturerId())
                .title(entity.getTitle())
                .sessionDate(entity.getSessionDate())
                .startTime(entity.getStartTime())
                .endTime(entity.getEndTime())
                .timezone(entity.getTimezone())
                .studyMode(entity.getStudyMode())
                .roomOrLink(entity.getRoomOrLink())
                .isCancelled(entity.getIsCancelled())
                .cancellationReason(entity.getCancellationReason())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
