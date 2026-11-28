package lk.lotusacademy.identity.service;

import lk.lotusacademy.identity.dto.UserResponseDto;
import lk.lotusacademy.identity.entity.UserEntity;
import lk.lotusacademy.identity.repository.UserRepository;
import lk.lotusacademy.shared.enums.UserRole;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public UserResponseDto getUserById(UUID id) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return UserResponseDto.fromEntity(user);
    }

    public List<UserResponseDto> getUsersByRole(UserRole role) {
        List<UserEntity> users = role != null ? userRepository.findByRole(role) : userRepository.findAll();
        return users.stream().map(UserResponseDto::fromEntity).collect(Collectors.toList());
    }

    @Transactional
    public UserResponseDto updateUserStatus(UUID id, String status) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        user.setStatus(status.toUpperCase());
        return UserResponseDto.fromEntity(userRepository.save(user));
    }
}
