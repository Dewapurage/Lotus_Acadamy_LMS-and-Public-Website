package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.QuizAttemptEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttemptEntity, UUID> {
    List<QuizAttemptEntity> findByQuizId(String quizId);
    List<QuizAttemptEntity> findByStudentId(UUID studentId);
}
