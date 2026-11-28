package lk.lotusacademy.academic.service;

import lk.lotusacademy.academic.dto.LearningMaterialDto;
import lk.lotusacademy.academic.entity.LearningMaterialEntity;
import lk.lotusacademy.academic.repository.LearningMaterialRepository;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lk.lotusacademy.shared.supabase.SupabaseStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LearningMaterialService {

    private final LearningMaterialRepository materialRepository;
    private final SupabaseStorageService storageService;

    @Transactional
    public LearningMaterialDto uploadMaterial(
            String courseId,
            String classId,
            String title,
            String materialType,
            byte[] fileBytes,
            String filename,
            String contentType,
            UUID uploadedBy
    ) {
        String bucket = "materials";
        String path = (classId != null ? classId : courseId) + "/" + UUID.randomUUID() + "-" + filename;
        storageService.uploadFile(bucket, path, fileBytes, contentType);
        String publicUrl = storageService.getPublicUrl(bucket, path);

        LearningMaterialEntity entity = LearningMaterialEntity.builder()
                .courseId(courseId)
                .classId(classId)
                .title(title)
                .materialType(materialType)
                .fileUrl(publicUrl)
                .fileSizeBytes((long) fileBytes.length)
                .uploadedBy(uploadedBy)
                .isArchived(false)
                .build();

        return mapToDto(materialRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<LearningMaterialDto> getMaterialsByCourse(String courseId) {
        return materialRepository.findByCourseIdAndIsArchivedFalse(courseId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<LearningMaterialDto> getMaterialsByClass(String classId) {
        return materialRepository.findByClassIdAndIsArchivedFalse(classId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void archiveMaterial(UUID materialId) {
        LearningMaterialEntity entity = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found: " + materialId));
        entity.setIsArchived(true);
        materialRepository.save(entity);
    }

    private LearningMaterialDto mapToDto(LearningMaterialEntity entity) {
        return LearningMaterialDto.builder()
                .id(entity.getId())
                .courseId(entity.getCourseId())
                .classId(entity.getClassId())
                .title(entity.getTitle())
                .materialType(entity.getMaterialType())
                .fileUrl(entity.getFileUrl())
                .fileSizeBytes(entity.getFileSizeBytes())
                .uploadedBy(entity.getUploadedBy())
                .uploadedAt(entity.getUploadedAt())
                .isArchived(entity.getIsArchived())
                .build();
    }
}
