package lk.lotusacademy.academic.controller;

import lk.lotusacademy.academic.dto.LearningMaterialDto;
import lk.lotusacademy.academic.service.LearningMaterialService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/materials")
@RequiredArgsConstructor
public class LearningMaterialController {

    private final LearningMaterialService materialService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<LearningMaterialDto>> uploadMaterial(
            @RequestParam String courseId,
            @RequestParam(required = false) String classId,
            @RequestParam String title,
            @RequestParam String materialType,
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) UUID uploadedBy) throws IOException {

        LearningMaterialDto dto = materialService.uploadMaterial(
                courseId,
                classId,
                title,
                materialType,
                file.getBytes(),
                file.getOriginalFilename(),
                file.getContentType(),
                uploadedBy
        );

        return ResponseEntity.ok(ApiResponse.success("Learning material uploaded to Supabase Storage", dto));
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<ApiResponse<List<LearningMaterialDto>>> getMaterialsByCourse(@PathVariable String courseId) {
        return ResponseEntity.ok(ApiResponse.success("Course materials retrieved",
                materialService.getMaterialsByCourse(courseId)));
    }

    @GetMapping("/class/{classId}")
    public ResponseEntity<ApiResponse<List<LearningMaterialDto>>> getMaterialsByClass(@PathVariable String classId) {
        return ResponseEntity.ok(ApiResponse.success("Class materials retrieved",
                materialService.getMaterialsByClass(classId)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> archiveMaterial(@PathVariable UUID id) {
        materialService.archiveMaterial(id);
        return ResponseEntity.ok(ApiResponse.success("Learning material archived", null));
    }
}
