package com.jobportal.dto.request;

import com.jobportal.entity.enums.ContactMessageStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ContactMessageReplyRequest(
        @NotNull(message = "Status is required")
        ContactMessageStatus status,

        @Size(max = 5000, message = "Reply must not exceed 5000 characters")
        String adminReply
) {
}
