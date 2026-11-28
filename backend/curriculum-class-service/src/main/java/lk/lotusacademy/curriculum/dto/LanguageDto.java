package lk.lotusacademy.curriculum.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LanguageDto {
    @NotBlank
    private String id;
    @NotBlank
    private String name;
    @NotBlank
    private String code;
    private String flagEmoji;
    private String description;
    private Boolean isActive;
    private Instant createdAt;
}
