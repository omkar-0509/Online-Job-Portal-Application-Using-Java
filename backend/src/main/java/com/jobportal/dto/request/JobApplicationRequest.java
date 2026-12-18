package com.jobportal.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record JobApplicationRequest(
        @NotNull(message = "Job ID is required")
        Long jobId,

        Long resumeId,

        @Size(max = 5000, message = "Cover letter must not exceed 5000 characters")
        String coverLetter
) {
}
