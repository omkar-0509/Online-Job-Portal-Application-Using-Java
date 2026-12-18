package com.jobportal.dto.response;

import com.jobportal.entity.JobApplication;
import com.jobportal.entity.enums.ApplicationStatus;

import java.time.Instant;

public record JobApplicationResponse(
        Long id,
        Long jobId,
        String jobTitle,
        String companyName,
        Long jobSeekerId,
        String applicantName,
        String applicantEmail,
        Long resumeId,
        String resumeFileName,
        String coverLetter,
        ApplicationStatus status,
        String employerNotes,
        Instant appliedAt,
        Instant updatedAt
) {
    public static JobApplicationResponse from(JobApplication application) {
        return new JobApplicationResponse(
                application.getId(),
                application.getJob().getId(),
                application.getJob().getTitle(),
                application.getJob().getEmployer().getCompanyName(),
                application.getJobSeeker().getId(),
                application.getJobSeeker().getUser().getFullName(),
                application.getJobSeeker().getUser().getEmail(),
                application.getResume() != null ? application.getResume().getId() : null,
                application.getResume() != null ? application.getResume().getFileName() : null,
                application.getCoverLetter(),
                application.getStatus(),
                application.getEmployerNotes(),
                application.getAppliedAt(),
                application.getUpdatedAt()
        );
    }
}
