package lk.lotusacademy.curriculum.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lk.lotusacademy.shared.enums.ClassStatus;
import lk.lotusacademy.shared.enums.StudyMode;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClassDto {
    @NotBlank
    private String id;

    @NotBlank
    private String courseId;

    @NotNull
    private UUID lecturerId;

    @NotBlank
    private String name;

    @NotNull
    @Min(1)
    @Max(value = 15, message = "Academy policy: Cohort class capacity cannot exceed 15 scholars")
    private Integer capacity;

    @NotNull
    private StudyMode studyMode;

    @NotNull
    private LocalDate startDate;

    @NotNull
    private LocalDate endDate;

    private ClassStatus status;
    private Instant createdAt;
}
