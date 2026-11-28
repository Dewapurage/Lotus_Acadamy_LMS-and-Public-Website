package lk.lotusacademy.cms.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnnouncementDto {
    private UUID id;
    @NotBlank
    private String title;
    @NotBlank
    private String content;
    private String category;
    private String priority;
    private UUID authorId;
    private String targetRole;
    private Instant publishedAt;
}
