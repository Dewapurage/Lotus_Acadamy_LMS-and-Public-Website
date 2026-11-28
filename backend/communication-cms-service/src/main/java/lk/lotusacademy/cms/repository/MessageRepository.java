package lk.lotusacademy.cms.repository;

import lk.lotusacademy.cms.entity.MessageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MessageRepository extends JpaRepository<MessageEntity, UUID> {
    List<MessageEntity> findByRecipientIdOrderBySentAtDesc(UUID recipientId);
    List<MessageEntity> findBySenderIdOrderBySentAtDesc(UUID senderId);
    List<MessageEntity> findByClassIdOrderBySentAtDesc(String classId);
    long countByRecipientIdAndIsReadFalse(UUID recipientId);
}
