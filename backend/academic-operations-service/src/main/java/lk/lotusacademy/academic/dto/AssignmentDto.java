package lk.lotusacademy.academic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentDto {
    private String id;
    @NotBlank
    private String classId;
    @NotBlank
    private String title;
    private String description;
    @NotNull
    private Instant deadline;
    private Integer maxScore;
    private Instant createdAt;
}
