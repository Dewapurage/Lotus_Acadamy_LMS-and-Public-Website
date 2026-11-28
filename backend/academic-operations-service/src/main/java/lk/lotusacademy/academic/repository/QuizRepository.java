package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.QuizEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<QuizEntity, String> {
    List<QuizEntity> findByCourseIdAndIsPublishedTrue(String courseId);
    List<QuizEntity> findByClassIdAndIsPublishedTrue(String classId);
}
