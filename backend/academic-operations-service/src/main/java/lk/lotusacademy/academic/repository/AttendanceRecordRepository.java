package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.AttendanceRecordEntity;
import lk.lotusacademy.shared.enums.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecordEntity, UUID> {
    List<AttendanceRecordEntity> findBySessionId(String sessionId);
    Optional<AttendanceRecordEntity> findBySessionIdAndStudentId(String sessionId, UUID studentId);
    List<AttendanceRecordEntity> findByStudentId(UUID studentId);
    long countBySessionIdInAndStudentIdAndStatus(List<String> sessionIds, UUID studentId, AttendanceStatus status);
    long countBySessionIdInAndStudentId(List<String> sessionIds, UUID studentId);
}
