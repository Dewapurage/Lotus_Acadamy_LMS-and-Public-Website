package lk.lotusacademy.cms.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AcademySettingDto {
    @NotBlank
    private String settingKey;
    @NotBlank
    private String settingValue;
    private Instant updatedAt;
}
