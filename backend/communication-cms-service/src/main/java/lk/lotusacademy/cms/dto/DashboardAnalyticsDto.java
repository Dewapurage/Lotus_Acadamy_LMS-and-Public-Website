package lk.lotusacademy.cms.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardAnalyticsDto {
    private long totalScholars;
    private long activeEnrollments;
    private long totalCourses;
    private long activeCohorts;
    private long totalLecturers;
    private BigDecimal averagePassRate;
    private BigDecimal averageAttendanceRate;
    private BigDecimal totalTuitionCollected;
    private Map<String, Long> scholarsByLanguage;
}
