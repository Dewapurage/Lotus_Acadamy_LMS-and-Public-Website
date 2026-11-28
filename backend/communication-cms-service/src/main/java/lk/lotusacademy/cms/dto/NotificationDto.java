package lk.lotusacademy.cms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDto {
    private UUID id;
    @NotNull
    private UUID userId;
    @NotBlank
    private String title;
    @NotBlank
    private String message;
    @NotBlank
    private String type;
    private Boolean isRead;
    private String actionUrl;
    private Instant createdAt;
}
