package lk.lotusacademy.identity.repository;

import lk.lotusacademy.identity.entity.LecturerEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LecturerRepository extends JpaRepository<LecturerEntity, UUID> {
    List<LecturerEntity> findBySpecializationContainingIgnoreCase(String specialization);
}
