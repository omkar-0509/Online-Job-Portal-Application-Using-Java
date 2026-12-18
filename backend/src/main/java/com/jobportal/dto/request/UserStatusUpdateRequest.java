package com.jobportal.dto.request;

import com.jobportal.entity.enums.AccountStatus;
import jakarta.validation.constraints.NotNull;

public record UserStatusUpdateRequest(
        @NotNull(message = "Account status is required")
        AccountStatus status
) {
}
