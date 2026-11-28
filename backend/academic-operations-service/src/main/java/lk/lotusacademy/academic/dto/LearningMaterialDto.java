package lk.lotusacademy.academic.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LearningMaterialDto {
    private UUID id;
    @NotBlank
    private String courseId;
    private String classId;
    @NotBlank
    private String title;
    @NotBlank
    private String materialType;
    @NotBlank
    private String fileUrl;
    private Long fileSizeBytes;
    private UUID uploadedBy;
    private Instant uploadedAt;
    private Boolean isArchived;
}
