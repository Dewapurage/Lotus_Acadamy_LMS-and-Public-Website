package lk.lotusacademy.academic.repository;

import lk.lotusacademy.academic.entity.TimetableSessionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface TimetableSessionRepository extends JpaRepository<TimetableSessionEntity, String> {
    List<TimetableSessionEntity> findByClassIdOrderBySessionDateAscStartTimeAsc(String classId);
    List<TimetableSessionEntity> findByLecturerIdAndSessionDate(UUID lecturerId, LocalDate sessionDate);

    @Query("SELECT CASE WHEN COUNT(s) > 0 THEN true ELSE false END FROM TimetableSessionEntity s " +
           "WHERE s.lecturerId = :lecturerId " +
           "AND s.sessionDate = :sessionDate " +
           "AND s.isCancelled = false " +
           "AND (:id IS NULL OR s.id != :id) " +
           "AND ((s.startTime < :endTime AND s.endTime > :startTime))")
    boolean hasLecturerConflict(
            @Param("lecturerId") UUID lecturerId,
            @Param("sessionDate") LocalDate sessionDate,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("id") String excludeSessionId
    );
}
