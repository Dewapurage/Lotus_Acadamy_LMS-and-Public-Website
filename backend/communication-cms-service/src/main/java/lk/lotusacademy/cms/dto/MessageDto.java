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
public class MessageDto {
    private UUID id;
    @NotNull
    private UUID senderId;
    private UUID recipientId;
    private String classId;
    private String subject;
    @NotBlank
    private String content;
    private Instant sentAt;
    private Boolean isRead;
}
