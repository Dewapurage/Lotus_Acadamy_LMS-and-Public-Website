package lk.lotusacademy.cms.repository;

import lk.lotusacademy.cms.entity.AcademySettingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AcademySettingRepository extends JpaRepository<AcademySettingEntity, String> {
}
