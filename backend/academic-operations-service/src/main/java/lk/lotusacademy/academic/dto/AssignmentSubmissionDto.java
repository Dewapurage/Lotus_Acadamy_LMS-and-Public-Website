package lk.lotusacademy.academic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lk.lotusacademy.shared.enums.SubmissionStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentSubmissionDto {
    private UUID id;
    @NotBlank
    private String assignmentId;
    @NotNull
    private UUID studentId;
    @NotBlank
    private String submissionUrl;
    private Instant submittedAt;
    private BigDecimal score;
    private String feedback;
    private UUID gradedBy;
    private Instant gradedAt;
    private SubmissionStatus status;
}
