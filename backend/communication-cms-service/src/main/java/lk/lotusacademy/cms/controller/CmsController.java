package lk.lotusacademy.cms.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.cms.dto.AcademySettingDto;
import lk.lotusacademy.cms.dto.GalleryItemDto;
import lk.lotusacademy.cms.service.CmsService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cms")
@RequiredArgsConstructor
public class CmsController {

    private final CmsService cmsService;

    @GetMapping("/settings/{key}")
    public ResponseEntity<ApiResponse<AcademySettingDto>> getSetting(@PathVariable String key) {
        return ResponseEntity.ok(ApiResponse.success("Setting retrieved", cmsService.getSetting(key)));
    }

    @PutMapping("/settings/{key}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AcademySettingDto>> updateSetting(
            @PathVariable String key,
            @RequestBody String jsonValue) {
        return ResponseEntity.ok(ApiResponse.success("Setting updated", cmsService.saveSetting(key, jsonValue)));
    }

    @GetMapping("/gallery")
    public ResponseEntity<ApiResponse<List<GalleryItemDto>>> getGallery(
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(ApiResponse.success("Gallery items retrieved",
                cmsService.getActiveGallery(category)));
    }

    @PostMapping("/gallery")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GalleryItemDto>> saveGalleryItem(@Valid @RequestBody GalleryItemDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Gallery item saved", cmsService.saveGalleryItem(dto)));
    }

    @DeleteMapping("/gallery/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteGalleryItem(@PathVariable String id) {
        cmsService.deleteGalleryItem(id);
        return ResponseEntity.ok(ApiResponse.success("Gallery item deleted", null));
    }
}
