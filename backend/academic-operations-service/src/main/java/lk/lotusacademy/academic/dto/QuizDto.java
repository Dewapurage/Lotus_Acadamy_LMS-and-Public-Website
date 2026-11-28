package lk.lotusacademy.academic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizDto {
    private String id;
    @NotBlank
    private String courseId;
    private String classId;
    @NotBlank
    private String title;
    @NotNull
    private Integer timeLimitMinutes;
    @NotNull
    private BigDecimal passPercentage;
    private String questionsJson;
    private Boolean isPublished;
    private Instant createdAt;
}
