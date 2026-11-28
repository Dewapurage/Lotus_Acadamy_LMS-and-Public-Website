package lk.lotusacademy.academic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lk.lotusacademy.shared.enums.StudyMode;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimetableSessionDto {
    private String id;
    @NotBlank
    private String classId;
    @NotNull
    private UUID lecturerId;
    @NotBlank
    private String title;
    @NotNull
    private LocalDate sessionDate;
    @NotNull
    private LocalTime startTime;
    @NotNull
    private LocalTime endTime;
    private String timezone;
    private StudyMode studyMode;
    @NotBlank
    private String roomOrLink;
    private Boolean isCancelled;
    private String cancellationReason;
    private Instant createdAt;
}
