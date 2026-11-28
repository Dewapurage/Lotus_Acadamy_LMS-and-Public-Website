package lk.lotusacademy.academic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lk.lotusacademy.shared.enums.AttendanceStatus;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceRecordDto {
    private UUID id;
    @NotBlank
    private String sessionId;
    @NotNull
    private UUID studentId;
    @NotNull
    private AttendanceStatus status;
    private Instant markedAt;
    private UUID markedBy;
    private String correctionNotes;
}
