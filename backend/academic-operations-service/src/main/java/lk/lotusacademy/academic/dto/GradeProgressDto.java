package lk.lotusacademy.academic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GradeProgressDto {
    private UUID id;
    @NotNull
    private UUID studentId;
    @NotBlank
    private String classId;
    private BigDecimal listeningScore;
    private BigDecimal readingScore;
    private BigDecimal speakingScore;
    private BigDecimal writingScore;
    private String overallBand;
    private BigDecimal attendancePercentage;
    private Integer lessonsCompleted;
    private Integer totalLessons;
    private Instant lastUpdated;
}
