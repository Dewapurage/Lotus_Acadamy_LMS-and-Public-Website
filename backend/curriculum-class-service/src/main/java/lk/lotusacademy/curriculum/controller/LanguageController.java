package lk.lotusacademy.curriculum.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.curriculum.dto.LanguageDto;
import lk.lotusacademy.curriculum.service.LanguageService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/languages")
@RequiredArgsConstructor
public class LanguageController {

    private final LanguageService languageService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<LanguageDto>>> getActiveLanguages() {
        return ResponseEntity.ok(ApiResponse.success("Languages retrieved successfully", languageService.getAllActiveLanguages()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LanguageDto>> getLanguageById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Language retrieved", languageService.getLanguageById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<LanguageDto>> saveLanguage(@Valid @RequestBody LanguageDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Language saved successfully", languageService.saveLanguage(dto)));
    }
}
