package lk.lotusacademy.curriculum.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LessonDto {
    private UUID id;
    private UUID moduleId;
    @NotBlank
    private String title;
    private Integer orderIndex;
    private String contentType;
    private String contentUrl;
    private Integer durationMinutes;
    private Boolean isPublished;
    private Instant createdAt;
}
