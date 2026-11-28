package lk.lotusacademy.identity.service;

import lk.lotusacademy.identity.dto.LecturerProfileDto;
import lk.lotusacademy.identity.entity.LecturerEntity;
import lk.lotusacademy.identity.repository.LecturerRepository;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LecturerService {

    private final LecturerRepository lecturerRepository;

    public List<LecturerProfileDto> getAllLecturers() {
        return lecturerRepository.findAll().stream()
                .map(LecturerProfileDto::fromEntity)
                .collect(Collectors.toList());
    }

    public LecturerProfileDto getLecturerById(UUID id) {
        LecturerEntity lecturer = lecturerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lecturer profile not found with id: " + id));
        return LecturerProfileDto.fromEntity(lecturer);
    }

    @Transactional
    public LecturerProfileDto updateLecturerProfile(UUID id, LecturerProfileDto dto) {
        LecturerEntity lecturer = lecturerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lecturer profile not found with id: " + id));

        if (dto.getTitle() != null) lecturer.setTitle(dto.getTitle());
        if (dto.getBiography() != null) lecturer.setBiography(dto.getBiography());
        if (dto.getSpecialization() != null) lecturer.setSpecialization(dto.getSpecialization());
        if (dto.getAccreditations() != null) lecturer.setAccreditations(dto.getAccreditations());
        if (dto.getPassRatePercentage() != null) lecturer.setPassRatePercentage(dto.getPassRatePercentage());

        return LecturerProfileDto.fromEntity(lecturerRepository.save(lecturer));
    }
}
