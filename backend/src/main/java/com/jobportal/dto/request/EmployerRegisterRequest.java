package com.jobportal.dto.request;

import com.jobportal.validation.StrongPassword;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EmployerRegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 120, message = "Full name must not exceed 120 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 150, message = "Email must not exceed 150 characters")
        String email,

        @NotBlank(message = "Password is required")
        @StrongPassword
        String password,

        @Size(max = 25, message = "Phone must not exceed 25 characters")
        String phone,

        @NotBlank(message = "Company name is required")
        @Size(max = 180, message = "Company name must not exceed 180 characters")
        String companyName,

        @Size(max = 120, message = "Industry must not exceed 120 characters")
        String industry,

        @Size(max = 150, message = "Location must not exceed 150 characters")
        String location,

        @Size(max = 255, message = "Website must not exceed 255 characters")
        String website
) {
}
