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
public class QuizAttemptDto {
    private UUID id;
    @NotBlank
    private String quizId;
    @NotNull
    private UUID studentId;
    @NotNull
    private BigDecimal score;
    private Boolean passed;
    private String answersJson;
    private Instant completedAt;
}
