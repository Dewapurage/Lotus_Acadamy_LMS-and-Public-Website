package lk.lotusacademy.academic.controller;

import lk.lotusacademy.academic.dto.CertificateDto;
import lk.lotusacademy.academic.service.CertificateService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/certificates")
@RequiredArgsConstructor
public class CertificateController {

    private final CertificateService certificateService;

    @PostMapping("/issue")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CertificateDto>> issueCertificate(
            @RequestParam UUID studentId,
            @RequestParam String courseId,
            @RequestParam String classId,
            @RequestParam(required = false) UUID approverId) {
        return ResponseEntity.ok(ApiResponse.success("Certificate issued successfully with verification hash",
                certificateService.issueCertificate(studentId, courseId, classId, approverId)));
    }

    @GetMapping("/verify/{codeOrHash}")
    public ResponseEntity<ApiResponse<CertificateDto>> verifyCertificate(@PathVariable String codeOrHash) {
        return ResponseEntity.ok(ApiResponse.success("Certificate verified successfully",
                certificateService.verifyCertificate(codeOrHash)));
    }

    @GetMapping("/scholar/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'LECTURER')")
    public ResponseEntity<ApiResponse<List<CertificateDto>>> getScholarCertificates(@PathVariable UUID studentId) {
        return ResponseEntity.ok(ApiResponse.success("Scholar certificates retrieved",
                certificateService.getScholarCertificates(studentId)));
    }
}
