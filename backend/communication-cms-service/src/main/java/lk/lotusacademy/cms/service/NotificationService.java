package lk.lotusacademy.cms.service;

import lk.lotusacademy.cms.dto.NotificationDto;
import lk.lotusacademy.cms.entity.NotificationEntity;
import lk.lotusacademy.cms.repository.NotificationRepository;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public NotificationDto sendNotification(UUID userId, String title, String message, String type, String actionUrl) {
        NotificationEntity entity = NotificationEntity.builder()
                .userId(userId)
                .title(title)
                .message(message)
                .type(type)
                .actionUrl(actionUrl)
                .isRead(false)
                .build();

        return mapToDto(notificationRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> getUserNotifications(UUID userId, boolean unreadOnly) {
        List<NotificationEntity> list = unreadOnly
                ? notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId)
                : notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);

        return list.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public void markAsRead(UUID notificationId) {
        NotificationEntity entity = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + notificationId));
        entity.setIsRead(true);
        notificationRepository.save(entity);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(UUID userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    private NotificationDto mapToDto(NotificationEntity entity) {
        return NotificationDto.builder()
                .id(entity.getId())
                .userId(entity.getUserId())
                .title(entity.getTitle())
                .message(entity.getMessage())
                .type(entity.getType())
                .isRead(entity.getIsRead())
                .actionUrl(entity.getActionUrl())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
