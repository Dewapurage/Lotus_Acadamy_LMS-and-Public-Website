package lk.lotusacademy.curriculum.repository;

import lk.lotusacademy.curriculum.entity.CourseModuleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CourseModuleRepository extends JpaRepository<CourseModuleEntity, UUID> {
    List<CourseModuleEntity> findByCourseIdOrderByOrderIndexAsc(String courseId);
}
