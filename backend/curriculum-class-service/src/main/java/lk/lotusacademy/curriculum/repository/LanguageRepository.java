package lk.lotusacademy.curriculum.repository;

import lk.lotusacademy.curriculum.entity.LanguageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LanguageRepository extends JpaRepository<LanguageEntity, String> {
    List<LanguageEntity> findByIsActiveTrue();
    Optional<LanguageEntity> findByCodeIgnoreCase(String code);
}
