package lk.lotusacademy.academic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lk.lotusacademy.shared.enums.EnrollmentStatus;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EnrollmentDto {
    private UUID id;
    @NotNull
    private UUID studentId;
    @NotBlank
    private String classId;
    private EnrollmentStatus status;
    private Boolean tuitionPaid;
    private String notes;
    private Instant enrolledAt;
}
