package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.EnrollmentEntity;
import lk.lotusacademy.shared.enums.EnrollmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EnrollmentRepository extends JpaRepository<EnrollmentEntity, UUID> {
    List<EnrollmentEntity> findByStudentId(UUID studentId);
    List<EnrollmentEntity> findByClassId(String classId);
    Optional<EnrollmentEntity> findByStudentIdAndClassId(UUID studentId, String classId);
    long countByClassIdAndStatus(String classId, EnrollmentStatus status);
}
