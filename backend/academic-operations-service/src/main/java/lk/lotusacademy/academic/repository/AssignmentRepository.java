package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.AssignmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignmentRepository extends JpaRepository<AssignmentEntity, String> {
    List<AssignmentEntity> findByClassIdOrderByDeadlineAsc(String classId);
}
