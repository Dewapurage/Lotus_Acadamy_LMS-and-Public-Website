package lk.lotusacademy.academic.controller;

import lk.lotusacademy.academic.dto.AttendanceRecordDto;
import lk.lotusacademy.academic.service.AttendanceService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lk.lotusacademy.shared.enums.AttendanceStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping("/mark")
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<AttendanceRecordDto>> markAttendance(
            @RequestParam String sessionId,
            @RequestParam UUID studentId,
            @RequestParam AttendanceStatus status,
            @RequestParam(required = false) UUID markedBy,
            @RequestParam(required = false) String notes) {
        return ResponseEntity.ok(ApiResponse.success("Attendance recorded",
                attendanceService.markAttendance(sessionId, studentId, status, markedBy, notes)));
    }

    @GetMapping("/session/{sessionId}")
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<AttendanceRecordDto>>> getSessionAttendance(@PathVariable String sessionId) {
        return ResponseEntity.ok(ApiResponse.success("Session attendance retrieved",
                attendanceService.getSessionAttendance(sessionId)));
    }

    @GetMapping("/scholar/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'LECTURER', 'ADMIN', 'PARENT')")
    public ResponseEntity<ApiResponse<List<AttendanceRecordDto>>> getStudentAttendance(@PathVariable UUID studentId) {
        return ResponseEntity.ok(ApiResponse.success("Scholar attendance history retrieved",
                attendanceService.getStudentAttendance(studentId)));
    }
}
