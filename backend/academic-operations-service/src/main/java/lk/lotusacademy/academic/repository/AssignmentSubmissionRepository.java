package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.AssignmentSubmissionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmissionEntity, UUID> {
    List<AssignmentSubmissionEntity> findByAssignmentId(String assignmentId);
    Optional<AssignmentSubmissionEntity> findByAssignmentIdAndStudentId(String assignmentId, UUID studentId);
    List<AssignmentSubmissionEntity> findByStudentId(UUID studentId);
}
