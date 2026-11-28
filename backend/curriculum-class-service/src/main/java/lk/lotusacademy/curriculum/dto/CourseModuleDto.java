package lk.lotusacademy.curriculum.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseModuleDto {
    private UUID id;
    @NotBlank
    private String courseId;
    @NotBlank
    private String title;
    private String description;
    private Integer orderIndex;
    private List<LessonDto> lessons;
    private Instant createdAt;
}
