package lk.lotusacademy.cms.repository;

import lk.lotusacademy.cms.entity.AnnouncementEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AnnouncementRepository extends JpaRepository<AnnouncementEntity, UUID> {
    List<AnnouncementEntity> findByTargetRoleInOrderByPublishedAtDesc(List<String> targetRoles);
    List<AnnouncementEntity> findAllByOrderByPublishedAtDesc();
}
