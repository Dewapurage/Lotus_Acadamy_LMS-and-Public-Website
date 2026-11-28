package lk.lotusacademy.identity.dto;

import lk.lotusacademy.identity.entity.StudentEntity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentProfileDto {
    private UUID id;
    private String studentId;
    private String email;
    private String firstName;
    private String lastName;
    private String nicPassport;
    private LocalDate dateOfBirth;
    private String address;
    private String emergencyContact;
    private String guardianName;
    private String guardianPhone;
    private String guardianEmail;
    private String currentCefrLevel;

    public static StudentProfileDto fromEntity(StudentEntity entity) {
        if (entity == null) return null;
        return StudentProfileDto.builder()
                .id(entity.getId())
                .studentId(entity.getStudentId())
                .email(entity.getUser() != null ? entity.getUser().getEmail() : null)
                .firstName(entity.getFirstName())
                .lastName(entity.getLastName())
                .nicPassport(entity.getNicPassport())
                .dateOfBirth(entity.getDateOfBirth())
                .address(entity.getAddress())
                .emergencyContact(entity.getEmergencyContact())
                .guardianName(entity.getGuardianName())
                .guardianPhone(entity.getGuardianPhone())
                .guardianEmail(entity.getGuardianEmail())
                .currentCefrLevel(entity.getCurrentCefrLevel())
                .build();
    }
}
