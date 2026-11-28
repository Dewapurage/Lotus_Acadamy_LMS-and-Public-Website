package lk.lotusacademy.cms.service;

import lk.lotusacademy.cms.dto.AcademySettingDto;
import lk.lotusacademy.cms.dto.GalleryItemDto;
import lk.lotusacademy.cms.entity.AcademySettingEntity;
import lk.lotusacademy.cms.entity.GalleryItemEntity;
import lk.lotusacademy.cms.repository.AcademySettingRepository;
import lk.lotusacademy.cms.repository.GalleryItemRepository;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CmsService {

    private final AcademySettingRepository settingRepository;
    private final GalleryItemRepository galleryRepository;

    @Transactional(readOnly = true)
    public AcademySettingDto getSetting(String key) {
        return settingRepository.findById(key)
                .map(entity -> new AcademySettingDto(entity.getSettingKey(), entity.getSettingValue(), entity.getUpdatedAt()))
                .orElse(new AcademySettingDto(key, "{}", null));
    }

    @Transactional
    public AcademySettingDto saveSetting(String key, String jsonValue) {
        AcademySettingEntity entity = AcademySettingEntity.builder()
                .settingKey(key)
                .settingValue(jsonValue)
                .build();
        AcademySettingEntity saved = settingRepository.save(entity);
        return new AcademySettingDto(saved.getSettingKey(), saved.getSettingValue(), saved.getUpdatedAt());
    }

    @Transactional(readOnly = true)
    public List<GalleryItemDto> getActiveGallery(String category) {
        List<GalleryItemEntity> list = (category != null && !category.isBlank())
                ? galleryRepository.findByCategoryAndIsActiveTrueOrderByDisplayOrderAsc(category)
                : galleryRepository.findByIsActiveTrueOrderByDisplayOrderAsc();

        return list.stream().map(this::mapGalleryDto).collect(Collectors.toList());
    }

    @Transactional
    public GalleryItemDto saveGalleryItem(GalleryItemDto dto) {
        GalleryItemEntity entity = GalleryItemEntity.builder()
                .id(dto.getId() != null ? dto.getId() : "GAL-" + System.currentTimeMillis())
                .title(dto.getTitle())
                .category(dto.getCategory() != null ? dto.getCategory() : "Academy")
                .imageUrl(dto.getImageUrl())
                .description(dto.getDescription())
                .displayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0)
                .isActive(dto.getIsActive() != null ? dto.getIsActive() : true)
                .build();

        return mapGalleryDto(galleryRepository.save(entity));
    }

    @Transactional
    public void deleteGalleryItem(String id) {
        if (!galleryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Gallery item not found: " + id);
        }
        galleryRepository.deleteById(id);
    }

    private GalleryItemDto mapGalleryDto(GalleryItemEntity entity) {
        return GalleryItemDto.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .category(entity.getCategory())
                .imageUrl(entity.getImageUrl())
                .description(entity.getDescription())
                .displayOrder(entity.getDisplayOrder())
                .isActive(entity.getIsActive())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
