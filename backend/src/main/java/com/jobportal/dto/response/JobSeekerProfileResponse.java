package com.jobportal.dto.response;

import com.jobportal.entity.JobSeekerProfile;

import java.math.BigDecimal;
import java.time.Instant;

public record JobSeekerProfileResponse(
        Long id,
        Long userId,
        String email,
        String fullName,
        String phone,
        String headline,
        String bio,
        String location,
        String skills,
        Integer experienceYears,
        String education,
        String currentTitle,
        BigDecimal expectedSalary,
        String portfolioUrl,
        String linkedinUrl,
        String githubUrl,
        boolean openToWork,
        Instant createdAt,
        Instant updatedAt
) {
    public static JobSeekerProfileResponse from(JobSeekerProfile profile) {
        return new JobSeekerProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getUser().getEmail(),
                profile.getUser().getFullName(),
                profile.getUser().getPhone(),
                profile.getHeadline(),
                profile.getBio(),
                profile.getLocation(),
                profile.getSkills(),
                profile.getExperienceYears(),
                profile.getEducation(),
                profile.getCurrentTitle(),
                profile.getExpectedSalary(),
                profile.getPortfolioUrl(),
                profile.getLinkedinUrl(),
                profile.getGithubUrl(),
                profile.isOpenToWork(),
                profile.getCreatedAt(),
                profile.getUpdatedAt()
        );
    }
}
