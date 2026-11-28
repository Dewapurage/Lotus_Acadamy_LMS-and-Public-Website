package lk.lotusacademy.cms.service;

import lk.lotusacademy.cms.dto.AnnouncementDto;
import lk.lotusacademy.cms.entity.AnnouncementEntity;
import lk.lotusacademy.cms.repository.AnnouncementRepository;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;

    @Transactional
    public AnnouncementDto createAnnouncement(AnnouncementDto dto) {
        AnnouncementEntity entity = AnnouncementEntity.builder()
                .title(dto.getTitle())
                .content(dto.getContent())
                .category(dto.getCategory() != null ? dto.getCategory() : "ACADEMIC")
                .priority(dto.getPriority() != null ? dto.getPriority() : "NORMAL")
                .authorId(dto.getAuthorId())
                .targetRole(dto.getTargetRole() != null ? dto.getTargetRole() : "ALL")
                .build();

        return mapToDto(announcementRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> getAnnouncementsForRole(String role) {
        List<String> targetRoles = (role != null)
                ? List.of("ALL", role.toUpperCase())
                : List.of("ALL");

        return announcementRepository.findByTargetRoleInOrderByPublishedAtDesc(targetRoles).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> getAllAnnouncements() {
        return announcementRepository.findAllByOrderByPublishedAtDesc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteAnnouncement(UUID id) {
        if (!announcementRepository.existsById(id)) {
            throw new ResourceNotFoundException("Announcement not found: " + id);
        }
        announcementRepository.deleteById(id);
    }

    private AnnouncementDto mapToDto(AnnouncementEntity entity) {
        return AnnouncementDto.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .content(entity.getContent())
                .category(entity.getCategory())
                .priority(entity.getPriority())
                .authorId(entity.getAuthorId())
                .targetRole(entity.getTargetRole())
                .publishedAt(entity.getPublishedAt())
                .build();
    }
}
