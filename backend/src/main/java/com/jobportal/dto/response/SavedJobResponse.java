package com.jobportal.dto.response;

import com.jobportal.entity.SavedJob;

import java.time.Instant;

public record SavedJobResponse(
        Long id,
        Long jobId,
        String jobTitle,
        String companyName,
        String location,
        String category,
        Instant savedAt
) {
    public static SavedJobResponse from(SavedJob savedJob) {
        return new SavedJobResponse(
                savedJob.getId(),
                savedJob.getJob().getId(),
                savedJob.getJob().getTitle(),
                savedJob.getJob().getEmployer().getCompanyName(),
                savedJob.getJob().getLocation(),
                savedJob.getJob().getCategory(),
                savedJob.getCreatedAt()
        );
    }
}
