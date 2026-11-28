package lk.lotusacademy.cms.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.cms.dto.MessageDto;
import lk.lotusacademy.cms.service.MessageService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @PostMapping("/send")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<MessageDto>> sendMessage(@Valid @RequestBody MessageDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Message dispatched", messageService.sendMessage(dto)));
    }

    @GetMapping("/inbox/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<MessageDto>>> getInbox(@PathVariable UUID userId) {
        return ResponseEntity.ok(ApiResponse.success("Inbox messages retrieved", messageService.getInbox(userId)));
    }

    @GetMapping("/sent/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<MessageDto>>> getSent(@PathVariable UUID userId) {
        return ResponseEntity.ok(ApiResponse.success("Sent messages retrieved", messageService.getSent(userId)));
    }

    @PatchMapping("/{messageId}/read")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<MessageDto>> markAsRead(@PathVariable UUID messageId) {
        return ResponseEntity.ok(ApiResponse.success("Message marked as read", messageService.markAsRead(messageId)));
    }

    @GetMapping("/unread-count/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(@PathVariable UUID userId) {
        return ResponseEntity.ok(ApiResponse.success("Unread message count", messageService.getUnreadCount(userId)));
    }
}
