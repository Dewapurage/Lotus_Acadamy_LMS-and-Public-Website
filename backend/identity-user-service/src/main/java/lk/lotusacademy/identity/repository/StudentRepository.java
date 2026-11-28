package lk.lotusacademy.identity.repository;

import lk.lotusacademy.identity.entity.StudentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface StudentRepository extends JpaRepository<StudentEntity, UUID> {
    Optional<StudentEntity> findByStudentId(String studentId);
    boolean existsByNicPassportIgnoreCase(String nicPassport);
    Optional<StudentEntity> findByNicPassportIgnoreCase(String nicPassport);

    @Query("SELECT s FROM StudentEntity s JOIN s.user u WHERE " +
           "LOWER(s.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.lastName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.studentId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<StudentEntity> searchStudents(@Param("query") String query);
}
