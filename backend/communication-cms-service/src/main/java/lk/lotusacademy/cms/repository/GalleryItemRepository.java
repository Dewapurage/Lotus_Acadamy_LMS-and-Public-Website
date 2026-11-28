package lk.lotusacademy.cms.repository;

import lk.lotusacademy.cms.entity.GalleryItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GalleryItemRepository extends JpaRepository<GalleryItemEntity, String> {
    List<GalleryItemEntity> findByIsActiveTrueOrderByDisplayOrderAsc();
    List<GalleryItemEntity> findByCategoryAndIsActiveTrueOrderByDisplayOrderAsc(String category);
}
