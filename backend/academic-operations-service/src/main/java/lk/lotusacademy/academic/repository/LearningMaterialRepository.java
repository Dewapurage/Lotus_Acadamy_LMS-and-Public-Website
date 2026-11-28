package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.LearningMaterialEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LearningMaterialRepository extends JpaRepository<LearningMaterialEntity, UUID> {
    List<LearningMaterialEntity> findByCourseIdAndIsArchivedFalse(String courseId);
    List<LearningMaterialEntity> findByClassIdAndIsArchivedFalse(String classId);
}
