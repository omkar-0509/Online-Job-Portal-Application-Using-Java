package com.jobportal.dto.request;

import com.jobportal.entity.enums.ExperienceLevel;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.JobType;
import com.jobportal.entity.enums.WorkMode;
import com.jobportal.validation.ValidSalaryRange;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

@ValidSalaryRange
public record JobRequest(
        @NotBlank(message = "Job title is required")
        @Size(max = 180, message = "Title must not exceed 180 characters")
        String title,

        @NotBlank(message = "Job description is required")
        String description,

        String requirements,

        String responsibilities,

        @NotBlank(message = "Category is required")
        @Size(max = 100, message = "Category must not exceed 100 characters")
        String category,

        @NotBlank(message = "Location is required")
        @Size(max = 150, message = "Location must not exceed 150 characters")
        String location,

        @NotNull(message = "Job type is required")
        JobType jobType,

        @NotNull(message = "Work mode is required")
        WorkMode workMode,

        @NotNull(message = "Experience level is required")
        ExperienceLevel experienceLevel,

        @DecimalMin(value = "0.0", message = "Minimum salary cannot be negative")
        BigDecimal minSalary,

        @DecimalMin(value = "0.0", message = "Maximum salary cannot be negative")
        BigDecimal maxSalary,

        @Size(max = 10, message = "Salary currency must not exceed 10 characters")
        String salaryCurrency,

        @Size(max = 1000, message = "Skills required must not exceed 1000 characters")
        String skillsRequired,

        @Min(value = 1, message = "Openings count must be at least 1")
        Integer openingsCount,

        LocalDate applicationDeadline,

        JobStatus status
) {
}
