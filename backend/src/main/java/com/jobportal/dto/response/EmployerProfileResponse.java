package com.jobportal.dto.response;

import com.jobportal.entity.EmployerProfile;

import java.time.Instant;

public record EmployerProfileResponse(
        Long id,
        Long userId,
        String email,
        String fullName,
        String phone,
        String companyName,
        String industry,
        String companySize,
        String website,
        String location,
        String description,
        String logoUrl,
        Integer foundedYear,
        boolean verified,
        Instant createdAt,
        Instant updatedAt
) {
    public static EmployerProfileResponse from(EmployerProfile profile) {
        return new EmployerProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getUser().getEmail(),
                profile.getUser().getFullName(),
                profile.getUser().getPhone(),
                profile.getCompanyName(),
                profile.getIndustry(),
                profile.getCompanySize(),
                profile.getWebsite(),
                profile.getLocation(),
                profile.getDescription(),
                profile.getLogoUrl(),
                profile.getFoundedYear(),
                profile.isVerified(),
                profile.getCreatedAt(),
                profile.getUpdatedAt()
        );
    }
}
