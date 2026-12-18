package com.jobportal.dto.request;

import jakarta.validation.constraints.NotNull;

public record EmployerVerificationRequest(
        @NotNull(message = "Verified flag is required")
        Boolean verified
) {
}
