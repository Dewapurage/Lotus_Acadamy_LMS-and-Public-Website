package lk.lotusacademy.curriculum.service;

import lk.lotusacademy.curriculum.dto.LanguageDto;
import lk.lotusacademy.curriculum.entity.LanguageEntity;
import lk.lotusacademy.curriculum.repository.LanguageRepository;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LanguageService {

    private final LanguageRepository languageRepository;

    @Transactional(readOnly = true)
    public List<LanguageDto> getAllActiveLanguages() {
        return languageRepository.findByIsActiveTrue().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public LanguageDto getLanguageById(String id) {
        return languageRepository.findById(id)
                .map(this::mapToDto)
                .orElseThrow(() -> new ResourceNotFoundException("Language not found with id: " + id));
    }

    @Transactional
    public LanguageDto saveLanguage(LanguageDto dto) {
        LanguageEntity entity = LanguageEntity.builder()
                .id(dto.getId().toLowerCase().trim())
                .name(dto.getName())
                .code(dto.getCode().toUpperCase().trim())
                .flagEmoji(dto.getFlagEmoji())
                .description(dto.getDescription())
                .isActive(dto.getIsActive() != null ? dto.getIsActive() : true)
                .build();
        return mapToDto(languageRepository.save(entity));
    }

    private LanguageDto mapToDto(LanguageEntity entity) {
        return LanguageDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .code(entity.getCode())
                .flagEmoji(entity.getFlagEmoji())
                .description(entity.getDescription())
                .isActive(entity.getIsActive())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
