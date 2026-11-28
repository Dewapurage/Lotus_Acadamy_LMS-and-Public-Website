package lk.lotusacademy.curriculum.repository;

import lk.lotusacademy.curriculum.entity.CourseEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<CourseEntity, String> {
    List<CourseEntity> findByLanguageIdAndIsActiveTrue(String languageId);
    List<CourseEntity> findByIsActiveTrue();
    List<CourseEntity> findByLevel(String level);
}
