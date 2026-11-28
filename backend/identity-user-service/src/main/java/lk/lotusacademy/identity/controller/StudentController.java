package lk.lotusacademy.identity.controller;

import lk.lotusacademy.identity.dto.StudentProfileDto;
import lk.lotusacademy.identity.service.StudentService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LECTURER', 'STUDENT', 'PARENT')")
    public ResponseEntity<ApiResponse<StudentProfileDto>> getStudentById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getStudentById(id)));
    }

    @GetMapping("/code/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LECTURER')")
    public ResponseEntity<ApiResponse<StudentProfileDto>> getByStudentId(@PathVariable String studentId) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getByStudentId(studentId)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LECTURER')")
    public ResponseEntity<ApiResponse<List<StudentProfileDto>>> searchStudents(
            @RequestParam(required = false) String query) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.searchStudents(query)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STUDENT')")
    public ResponseEntity<ApiResponse<StudentProfileDto>> updateProfile(
            @PathVariable UUID id,
            @RequestBody StudentProfileDto dto) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.updateProfile(id, dto)));
    }
}
