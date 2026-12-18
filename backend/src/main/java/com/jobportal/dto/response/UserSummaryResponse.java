package com.jobportal.dto.response;

import com.jobportal.entity.User;
import com.jobportal.entity.enums.AccountStatus;
import com.jobportal.entity.enums.UserRole;

import java.time.Instant;

public record UserSummaryResponse(
        Long id,
        String email,
        String fullName,
        String phone,
        UserRole role,
        AccountStatus status,
        Instant createdAt,
        Instant updatedAt
) {
    public static UserSummaryResponse from(User user) {
        return new UserSummaryResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
