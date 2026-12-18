package com.jobportal.dto.response;

import com.jobportal.entity.ContactMessage;
import com.jobportal.entity.enums.ContactMessageStatus;

import java.time.Instant;

public record ContactMessageResponse(
        Long id,
        Long userId,
        String name,
        String email,
        String subject,
        String message,
        ContactMessageStatus status,
        String adminReply,
        Instant createdAt,
        Instant updatedAt
) {
    public static ContactMessageResponse from(ContactMessage contactMessage) {
        return new ContactMessageResponse(
                contactMessage.getId(),
                contactMessage.getUser() != null ? contactMessage.getUser().getId() : null,
                contactMessage.getName(),
                contactMessage.getEmail(),
                contactMessage.getSubject(),
                contactMessage.getMessage(),
                contactMessage.getStatus(),
                contactMessage.getAdminReply(),
                contactMessage.getCreatedAt(),
                contactMessage.getUpdatedAt()
        );
    }
}
