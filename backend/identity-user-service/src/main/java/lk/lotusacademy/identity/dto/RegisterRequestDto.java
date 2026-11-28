package lk.lotusacademy.identity.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lk.lotusacademy.shared.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequestDto {

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @Email(message = "Invalid personal email format")
    private String personalEmail;

    private String nicPassport;

    @NotBlank(message = "Password is required")
    private String password;

    @NotBlank(message = "Full name is required")
    private String name;

    private String phone;

    @NotNull(message = "Role is required")
    private UserRole role;

    // Student fields
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private String address;
    private String emergencyContact;
    private String guardianName;
    private String guardianPhone;
    private String guardianEmail;

    // Lecturer fields
    private String title;
    private String biography;
    private String specialization;
}
