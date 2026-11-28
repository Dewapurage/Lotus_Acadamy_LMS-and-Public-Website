package lk.lotusacademy.identity.dto;

import lk.lotusacademy.identity.entity.LecturerEntity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LecturerProfileDto {
    private UUID id;
    private String email;
    private String name;
    private String title;
    private String biography;
    private String specialization;
    private String accreditations;
    private BigDecimal passRatePercentage;

    public static LecturerProfileDto fromEntity(LecturerEntity entity) {
        if (entity == null) return null;
        return LecturerProfileDto.builder()
                .id(entity.getId())
                .email(entity.getUser() != null ? entity.getUser().getEmail() : null)
                .name(entity.getUser() != null ? entity.getUser().getName() : null)
                .title(entity.getTitle())
                .biography(entity.getBiography())
                .specialization(entity.getSpecialization())
                .accreditations(entity.getAccreditations())
                .passRatePercentage(entity.getPassRatePercentage())
                .build();
    }
}
