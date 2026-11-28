package lk.lotusacademy.cms.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.cms.dto.AnnouncementDto;
import lk.lotusacademy.cms.service.AnnouncementService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/announcements")
@RequiredArgsConstructor
public class AnnouncementController {

    private final AnnouncementService announcementService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AnnouncementDto>> createAnnouncement(@Valid @RequestBody AnnouncementDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Announcement broadcast successfully",
                announcementService.createAnnouncement(dto)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AnnouncementDto>>> getAnnouncements(
            @RequestParam(required = false) String role) {
        return ResponseEntity.ok(ApiResponse.success("Announcements retrieved",
                announcementService.getAnnouncementsForRole(role)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteAnnouncement(@PathVariable UUID id) {
        announcementService.deleteAnnouncement(id);
        return ResponseEntity.ok(ApiResponse.success("Announcement deleted", null));
    }
}
