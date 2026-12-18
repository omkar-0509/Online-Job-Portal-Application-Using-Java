package com.jobportal.dto.response;

import com.jobportal.entity.enums.UserRole;

public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresInMs,
        Long userId,
        String email,
        String fullName,
        UserRole role
) {
}
