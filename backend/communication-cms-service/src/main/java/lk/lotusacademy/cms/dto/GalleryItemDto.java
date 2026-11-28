package lk.lotusacademy.cms.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GalleryItemDto {
    @NotBlank
    private String id;
    @NotBlank
    private String title;
    private String category;
    @NotBlank
    private String imageUrl;
    private String description;
    private Integer displayOrder;
    private Boolean isActive;
    private Instant createdAt;
}
