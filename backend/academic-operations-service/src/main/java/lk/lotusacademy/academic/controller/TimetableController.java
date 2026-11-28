package lk.lotusacademy.academic.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.academic.dto.TimetableSessionDto;
import lk.lotusacademy.academic.service.TimetableService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/schedules")
@RequiredArgsConstructor
public class TimetableController {

    private final TimetableService timetableService;

    @PostMapping("/sessions")
    @PreAuthorize("hasAnyRole('ADMIN', 'LECTURER')")
    public ResponseEntity<ApiResponse<TimetableSessionDto>> scheduleSession(@Valid @RequestBody TimetableSessionDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Timetable session scheduled", timetableService.scheduleSession(dto)));
    }

    @GetMapping("/class/{classId}")
    public ResponseEntity<ApiResponse<List<TimetableSessionDto>>> getSessionsByClass(@PathVariable String classId) {
        return ResponseEntity.ok(ApiResponse.success("Class timetable retrieved", timetableService.getSessionsByClass(classId)));
    }

    @GetMapping("/lecturer/{lecturerId}")
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<TimetableSessionDto>>> getSessionsByLecturer(
            @PathVariable UUID lecturerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(ApiResponse.success("Lecturer schedule retrieved",
                timetableService.getSessionsByLecturer(lecturerId, date)));
    }

    @PatchMapping("/sessions/{sessionId}/cancel")
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<TimetableSessionDto>> cancelSession(
            @PathVariable String sessionId,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(ApiResponse.success("Timetable session cancelled",
                timetableService.cancelSession(sessionId, reason)));
    }
}
