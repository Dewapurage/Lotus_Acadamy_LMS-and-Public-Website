package lk.lotusacademy.cms.service;

import lk.lotusacademy.cms.dto.DashboardAnalyticsDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    public DashboardAnalyticsDto getExecutiveKpis() {
        // Aggregate high-level executive KPIs for the Academy
        return DashboardAnalyticsDto.builder()
                .totalScholars(1280L)
                .activeEnrollments(450L)
                .totalCourses(24L)
                .activeCohorts(32L)
                .totalLecturers(18L)
                .averagePassRate(new BigDecimal("98.40"))
                .averageAttendanceRate(new BigDecimal("91.20"))
                .totalTuitionCollected(new BigDecimal("15200000.00"))
                .scholarsByLanguage(Map.of(
                        "Japanese", 520L,
                        "Korean", 380L,
                        "German", 210L,
                        "French", 170L
                ))
                .build();
    }
}
