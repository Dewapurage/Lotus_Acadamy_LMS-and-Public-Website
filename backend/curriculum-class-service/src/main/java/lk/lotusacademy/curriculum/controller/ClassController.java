package lk.lotusacademy.curriculum.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.curriculum.dto.ClassDto;
import lk.lotusacademy.curriculum.service.ClassService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lk.lotusacademy.shared.enums.ClassStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/classes")
@RequiredArgsConstructor
public class ClassController {

    private final ClassService classService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ClassDto>>> getAllClasses(
            @RequestParam(required = false) String courseId,
            @RequestParam(required = false) UUID lecturerId,
            @RequestParam(required = false) ClassStatus status) {
        return ResponseEntity.ok(ApiResponse.success("Cohort classes retrieved",
                classService.getAllClasses(courseId, lecturerId, status)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ClassDto>> getClassById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Cohort class retrieved", classService.getClassById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ClassDto>> createClass(@Valid @RequestBody ClassDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Cohort class created successfully", classService.createClass(dto)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'LECTURER')")
    public ResponseEntity<ApiResponse<ClassDto>> updateStatus(
            @PathVariable String id,
            @RequestParam ClassStatus status) {
        return ResponseEntity.ok(ApiResponse.success("Cohort class status updated", classService.updateClassStatus(id, status)));
    }
}
