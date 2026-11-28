package lk.lotusacademy.curriculum.repository;

import lk.lotusacademy.curriculum.entity.LessonEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LessonRepository extends JpaRepository<LessonEntity, UUID> {
    List<LessonEntity> findByModuleIdOrderByOrderIndexAsc(UUID moduleId);
    List<LessonEntity> findByModuleIdAndIsPublishedTrueOrderByOrderIndexAsc(UUID moduleId);
}
