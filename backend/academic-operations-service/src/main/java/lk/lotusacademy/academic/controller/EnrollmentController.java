package lk.lotusacademy.academic.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.academic.dto.EnrollmentDto;
import lk.lotusacademy.academic.service.EnrollmentService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lk.lotusacademy.shared.enums.EnrollmentStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    @PostMapping("/apply")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
    public ResponseEntity<ApiResponse<EnrollmentDto>> apply(
            @RequestParam UUID studentId,
            @RequestParam String classId,
            @RequestParam(required = false) String notes) {
        return ResponseEntity.ok(ApiResponse.success("Enrollment requested",
                enrollmentService.enrollScholar(studentId, classId, notes)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<EnrollmentDto>> updateStatus(
            @PathVariable UUID id,
            @RequestParam EnrollmentStatus status,
            @RequestParam(required = false) Boolean tuitionPaid) {
        return ResponseEntity.ok(ApiResponse.success("Enrollment status updated",
                enrollmentService.updateStatus(id, status, tuitionPaid)));
    }

    @GetMapping("/scholar/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<EnrollmentDto>>> getStudentEnrollments(@PathVariable UUID studentId) {
        return ResponseEntity.ok(ApiResponse.success("Scholar enrollments retrieved",
                enrollmentService.getStudentEnrollments(studentId)));
    }

    @GetMapping("/class/{classId}")
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<EnrollmentDto>>> getClassEnrollments(@PathVariable String classId) {
        return ResponseEntity.ok(ApiResponse.success("Cohort class enrollments retrieved",
                enrollmentService.getClassEnrollments(classId)));
    }
}
