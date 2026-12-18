package com.jobportal.dto.request;

import com.jobportal.entity.enums.ApplicationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ApplicationStatusUpdateRequest(
        @NotNull(message = "Application status is required")
        ApplicationStatus status,

        @Size(max = 2000, message = "Employer notes must not exceed 2000 characters")
        String employerNotes
) {
}
