package lk.lotusacademy.cms.controller;

import lk.lotusacademy.cms.dto.DashboardAnalyticsDto;
import lk.lotusacademy.cms.service.AnalyticsService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/executive-kpis")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DashboardAnalyticsDto>> getExecutiveKpis() {
        return ResponseEntity.ok(ApiResponse.success("Executive dashboard analytics retrieved",
                analyticsService.getExecutiveKpis()));
    }
}
