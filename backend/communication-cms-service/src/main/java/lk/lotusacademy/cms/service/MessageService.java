package lk.lotusacademy.cms.service;

import lk.lotusacademy.cms.dto.MessageDto;
import lk.lotusacademy.cms.entity.MessageEntity;
import lk.lotusacademy.cms.repository.MessageRepository;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;

    @Transactional
    public MessageDto sendMessage(MessageDto dto) {
        MessageEntity entity = MessageEntity.builder()
                .senderId(dto.getSenderId())
                .recipientId(dto.getRecipientId())
                .classId(dto.getClassId())
                .subject(dto.getSubject())
                .content(dto.getContent())
                .isRead(false)
                .build();

        return mapToDto(messageRepository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<MessageDto> getInbox(UUID recipientId) {
        return messageRepository.findByRecipientIdOrderBySentAtDesc(recipientId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MessageDto> getSent(UUID senderId) {
        return messageRepository.findBySenderIdOrderBySentAtDesc(senderId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public MessageDto markAsRead(UUID messageId) {
        MessageEntity message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found: " + messageId));
        message.setIsRead(true);
        return mapToDto(messageRepository.save(message));
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(UUID recipientId) {
        return messageRepository.countByRecipientIdAndIsReadFalse(recipientId);
    }

    private MessageDto mapToDto(MessageEntity entity) {
        return MessageDto.builder()
                .id(entity.getId())
                .senderId(entity.getSenderId())
                .recipientId(entity.getRecipientId())
                .classId(entity.getClassId())
                .subject(entity.getSubject())
                .content(entity.getContent())
                .sentAt(entity.getSentAt())
                .isRead(entity.getIsRead())
                .build();
    }
}
