package lk.lotusacademy.curriculum.repository;

import lk.lotusacademy.curriculum.entity.ClassEntity;
import lk.lotusacademy.shared.enums.ClassStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ClassRepository extends JpaRepository<ClassEntity, String> {
    List<ClassEntity> findByCourseId(String courseId);
    List<ClassEntity> findByLecturerId(UUID lecturerId);
    List<ClassEntity> findByStatus(ClassStatus status);
}
