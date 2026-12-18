package com.jobportal.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EmployerProfileUpdateRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 120, message = "Full name must not exceed 120 characters")
        String fullName,

        @Size(max = 25, message = "Phone must not exceed 25 characters")
        String phone,

        @NotBlank(message = "Company name is required")
        @Size(max = 180, message = "Company name must not exceed 180 characters")
        String companyName,

        @Size(max = 120, message = "Industry must not exceed 120 characters")
        String industry,

        @Size(max = 50, message = "Company size must not exceed 50 characters")
        String companySize,

        @Size(max = 255, message = "Website must not exceed 255 characters")
        String website,

        @Size(max = 150, message = "Location must not exceed 150 characters")
        String location,

        String description,

        @Size(max = 255, message = "Logo URL must not exceed 255 characters")
        String logoUrl,

        @Min(value = 1800, message = "Founded year must be valid")
        Integer foundedYear
) {
}
