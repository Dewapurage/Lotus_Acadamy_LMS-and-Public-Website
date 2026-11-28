package lk.lotusacademy.academic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CertificateDto {
    private UUID id;
    private String certificateCode;
    @NotNull
    private UUID studentId;
    @NotBlank
    private String courseId;
    private String classId;
    private LocalDate issueDate;
    private String gradeConferred;
    private BigDecimal attendanceRate;
    private String verificationHash;
    private String pdfUrl;
    private UUID approvedBy;
    private Instant createdAt;
}
