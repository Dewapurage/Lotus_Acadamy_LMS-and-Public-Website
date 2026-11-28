package lk.lotusacademy.identity.service;

import lk.lotusacademy.identity.dto.StudentProfileDto;
import lk.lotusacademy.identity.entity.StudentEntity;
import lk.lotusacademy.identity.repository.StudentRepository;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentProfileDto getStudentById(UUID id) {
        StudentEntity student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found with id: " + id));
        return StudentProfileDto.fromEntity(student);
    }

    public StudentProfileDto getByStudentId(String studentId) {
        StudentEntity student = studentRepository.findByStudentId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with code: " + studentId));
        return StudentProfileDto.fromEntity(student);
    }

    public List<StudentProfileDto> searchStudents(String query) {
        List<StudentEntity> list = (query != null && !query.isBlank())
                ? studentRepository.searchStudents(query.trim())
                : studentRepository.findAll();
        return list.stream().map(StudentProfileDto::fromEntity).collect(Collectors.toList());
    }

    @Transactional
    public StudentProfileDto updateProfile(UUID id, StudentProfileDto dto) {
        StudentEntity student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found with id: " + id));

        if (dto.getFirstName() != null) student.setFirstName(dto.getFirstName());
        if (dto.getLastName() != null) student.setLastName(dto.getLastName());
        if (dto.getDateOfBirth() != null) student.setDateOfBirth(dto.getDateOfBirth());
        if (dto.getAddress() != null) student.setAddress(dto.getAddress());
        if (dto.getEmergencyContact() != null) student.setEmergencyContact(dto.getEmergencyContact());
        if (dto.getGuardianName() != null) student.setGuardianName(dto.getGuardianName());
        if (dto.getGuardianPhone() != null) student.setGuardianPhone(dto.getGuardianPhone());
        if (dto.getGuardianEmail() != null) student.setGuardianEmail(dto.getGuardianEmail());
        if (dto.getCurrentCefrLevel() != null) student.setCurrentCefrLevel(dto.getCurrentCefrLevel());

        return StudentProfileDto.fromEntity(studentRepository.save(student));
    }
}
