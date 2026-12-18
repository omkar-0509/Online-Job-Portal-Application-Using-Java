package com.jobportal.dto.response;

import com.jobportal.entity.Job;
import com.jobportal.entity.enums.ExperienceLevel;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.JobType;
import com.jobportal.entity.enums.WorkMode;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record JobResponse(
        Long id,
        Long employerId,
        String companyName,
        boolean companyVerified,
        String title,
        String description,
        String requirements,
        String responsibilities,
        String category,
        String location,
        JobType jobType,
        WorkMode workMode,
        ExperienceLevel experienceLevel,
        BigDecimal minSalary,
        BigDecimal maxSalary,
        String salaryCurrency,
        String skillsRequired,
        Integer openingsCount,
        LocalDate applicationDeadline,
        JobStatus status,
        Instant createdAt,
        Instant updatedAt
) {
    public static JobResponse from(Job job) {
        return new JobResponse(
                job.getId(),
                job.getEmployer().getId(),
                job.getEmployer().getCompanyName(),
                job.getEmployer().isVerified(),
                job.getTitle(),
                job.getDescription(),
                job.getRequirements(),
                job.getResponsibilities(),
                job.getCategory(),
                job.getLocation(),
                job.getJobType(),
                job.getWorkMode(),
                job.getExperienceLevel(),
                job.getMinSalary(),
                job.getMaxSalary(),
                job.getSalaryCurrency(),
                job.getSkillsRequired(),
                job.getOpeningsCount(),
                job.getApplicationDeadline(),
                job.getStatus(),
                job.getCreatedAt(),
                job.getUpdatedAt()
        );
    }
}
