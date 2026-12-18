package com.jobportal.dto.response;

import com.jobportal.entity.Resume;

import java.time.Instant;

public record ResumeResponse(
        Long id,
        Long jobSeekerId,
        String title,
        String fileName,
        String contentType,
        Long fileSize,
        boolean primary,
        Instant createdAt,
        Instant updatedAt
) {
    public static ResumeResponse from(Resume resume) {
        return new ResumeResponse(
                resume.getId(),
                resume.getJobSeeker().getId(),
                resume.getTitle(),
                resume.getFileName(),
                resume.getContentType(),
                resume.getFileSize(),
                resume.isPrimary(),
                resume.getCreatedAt(),
                resume.getUpdatedAt()
        );
    }
}
