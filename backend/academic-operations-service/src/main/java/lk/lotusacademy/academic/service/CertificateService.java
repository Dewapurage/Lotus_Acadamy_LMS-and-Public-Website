package lk.lotusacademy.academic.service;

import lk.lotusacademy.academic.dto.CertificateDto;
import lk.lotusacademy.academic.entity.CertificateEntity;
import lk.lotusacademy.academic.entity.GradeProgressEntity;
import lk.lotusacademy.academic.repository.CertificateRepository;
import lk.lotusacademy.academic.repository.GradeProgressRepository;
import lk.lotusacademy.shared.exception.BadRequestException;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDate;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final GradeProgressRepository gradeProgressRepository;

    private static final BigDecimal MIN_ATTENDANCE_PERCENTAGE = new BigDecimal("80.00");

    @Transactional
    public CertificateDto issueCertificate(UUID studentId, String courseId, String classId, UUID approverId) {
        // Enforce Academy completion criteria: >= 80% attendance
        GradeProgressEntity progress = gradeProgressRepository.findByStudentIdAndClassId(studentId, classId)
                .orElseThrow(() -> new BadRequestException("No academic progress record found for scholar in class: " + classId));

        if (progress.getAttendancePercentage().compareTo(MIN_ATTENDANCE_PERCENTAGE) < 0) {
            throw new BadRequestException("Scholar is ineligible for certificate: Attendance is " +
                    progress.getAttendancePercentage() + "%, which is below the mandatory 80.00% academy requirement.");
        }

        // Determine grade conferred
        BigDecimal avgScore = progress.getListeningScore()
                .add(progress.getReadingScore())
                .add(progress.getSpeakingScore())
                .add(progress.getWritingScore())
                .divide(BigDecimal.valueOf(4), 2, java.math.RoundingMode.HALF_UP);

        String grade;
        if (avgScore.compareTo(new BigDecimal("85.00")) >= 0) {
            grade = "Distinction";
        } else if (avgScore.compareTo(new BigDecimal("75.00")) >= 0) {
            grade = "Merit";
        } else if (avgScore.compareTo(new BigDecimal("65.00")) >= 0) {
            grade = "Pass";
        } else {
            throw new BadRequestException("Scholar is ineligible for certificate: Average assessment score " +
                    avgScore + "% is below the passing mark of 65.00%.");
        }

        int year = LocalDate.now().getYear();
        String randomSuffix = UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        String certCode = String.format("LOTUS-CERT-%d-%s", year, randomSuffix);

        // Compute verification SHA-256 hash
        String rawPayload = certCode + ":" + studentId + ":" + courseId + ":" + year;
        String verificationHash = generateSha256(rawPayload);

        CertificateEntity cert = CertificateEntity.builder()
                .certificateCode(certCode)
                .studentId(studentId)
                .courseId(courseId)
                .classId(classId)
                .issueDate(LocalDate.now())
                .gradeConferred(grade)
                .attendanceRate(progress.getAttendancePercentage())
                .verificationHash(verificationHash)
                .approvedBy(approverId)
                .build();

        return mapToDto(certificateRepository.save(cert));
    }

    @Transactional(readOnly = true)
    public CertificateDto verifyCertificate(String certificateCode) {
        CertificateEntity entity = certificateRepository.findByCertificateCode(certificateCode.trim().toUpperCase())
                .or(() -> certificateRepository.findByVerificationHash(certificateCode.trim()))
                .orElseThrow(() -> new ResourceNotFoundException("No valid certificate found with code/hash: " + certificateCode));

        return mapToDto(entity);
    }

    @Transactional(readOnly = true)
    public List<CertificateDto> getScholarCertificates(UUID studentId) {
        return certificateRepository.findByStudentId(studentId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private String generateSha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            return UUID.randomUUID().toString().replace("-", "");
        }
    }

    private CertificateDto mapToDto(CertificateEntity entity) {
        return CertificateDto.builder()
                .id(entity.getId())
                .certificateCode(entity.getCertificateCode())
                .studentId(entity.getStudentId())
                .courseId(entity.getCourseId())
                .classId(entity.getClassId())
                .issueDate(entity.getIssueDate())
                .gradeConferred(entity.getGradeConferred())
                .attendanceRate(entity.getAttendanceRate())
                .verificationHash(entity.getVerificationHash())
                .pdfUrl(entity.getPdfUrl())
                .approvedBy(entity.getApprovedBy())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
