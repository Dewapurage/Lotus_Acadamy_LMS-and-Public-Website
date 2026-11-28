package lk.lotusacademy.identity.dto;

import lk.lotusacademy.identity.entity.UserEntity;
import lk.lotusacademy.shared.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponseDto {
    private UUID id;
    private String email;
    private String personalEmail;
    private String name;
    private String phone;
    private UserRole role;
    private String status;
    private String avatarUrl;
    private Instant createdAt;

    public static UserResponseDto fromEntity(UserEntity entity) {
        if (entity == null) return null;
        return UserResponseDto.builder()
                .id(entity.getId())
                .email(entity.getEmail())
                .personalEmail(entity.getPersonalEmail())
                .name(entity.getName())
                .phone(entity.getPhone())
                .role(entity.getRole())
                .status(entity.getStatus())
                .avatarUrl(entity.getAvatarUrl())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
