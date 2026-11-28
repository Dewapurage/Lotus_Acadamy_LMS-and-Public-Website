package lk.lotusacademy.identity.controller;

import lk.lotusacademy.identity.dto.LecturerProfileDto;
import lk.lotusacademy.identity.service.LecturerService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/lecturers")
@RequiredArgsConstructor
public class LecturerController {

    private final LecturerService lecturerService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<LecturerProfileDto>>> getAllLecturers() {
        return ResponseEntity.ok(ApiResponse.ok(lecturerService.getAllLecturers()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LecturerProfileDto>> getLecturerById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(lecturerService.getLecturerById(id)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LECTURER')")
    public ResponseEntity<ApiResponse<LecturerProfileDto>> updateLecturerProfile(
            @PathVariable UUID id,
            @RequestBody LecturerProfileDto dto) {
        return ResponseEntity.ok(ApiResponse.ok(lecturerService.updateLecturerProfile(id, dto)));
    }
}
