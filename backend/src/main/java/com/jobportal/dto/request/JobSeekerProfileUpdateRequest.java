package com.jobportal.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record JobSeekerProfileUpdateRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 120, message = "Full name must not exceed 120 characters")
        String fullName,

        @Size(max = 25, message = "Phone must not exceed 25 characters")
        String phone,

        @Size(max = 200, message = "Headline must not exceed 200 characters")
        String headline,

        String bio,

        @Size(max = 150, message = "Location must not exceed 150 characters")
        String location,

        @Size(max = 1000, message = "Skills must not exceed 1000 characters")
        String skills,

        @Min(value = 0, message = "Experience years cannot be negative")
        Integer experienceYears,

        @Size(max = 500, message = "Education must not exceed 500 characters")
        String education,

        @Size(max = 150, message = "Current title must not exceed 150 characters")
        String currentTitle,

        @DecimalMin(value = "0.0", message = "Expected salary cannot be negative")
        BigDecimal expectedSalary,

        @Size(max = 255, message = "Portfolio URL must not exceed 255 characters")
        String portfolioUrl,

        @Size(max = 255, message = "LinkedIn URL must not exceed 255 characters")
        String linkedinUrl,

        @Size(max = 255, message = "GitHub URL must not exceed 255 characters")
        String githubUrl,

        Boolean openToWork
) {
}
