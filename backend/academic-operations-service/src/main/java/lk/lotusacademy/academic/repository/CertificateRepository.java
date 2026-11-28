package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.CertificateEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CertificateRepository extends JpaRepository<CertificateEntity, UUID> {
    Optional<CertificateEntity> findByCertificateCode(String certificateCode);
    Optional<CertificateEntity> findByVerificationHash(String verificationHash);
    List<CertificateEntity> findByStudentId(UUID studentId);
}
