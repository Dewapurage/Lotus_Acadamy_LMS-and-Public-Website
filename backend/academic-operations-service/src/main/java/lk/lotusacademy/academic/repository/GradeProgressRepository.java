package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.GradeProgressEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface GradeProgressRepository extends JpaRepository<GradeProgressEntity, UUID> {
    Optional<GradeProgressEntity> findByStudentIdAndClassId(UUID studentId, String classId);
    List<GradeProgressEntity> findByStudentId(UUID studentId);
    List<GradeProgressEntity> findByClassId(String classId);
}
