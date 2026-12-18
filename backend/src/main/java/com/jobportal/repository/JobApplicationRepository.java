package com.jobportal.repository;

import com.jobportal.entity.JobApplication;
import com.jobportal.entity.enums.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    boolean existsByJobIdAndJobSeekerId(Long jobId, Long jobSeekerId);

    Optional<JobApplication> findByJobIdAndJobSeekerId(Long jobId, Long jobSeekerId);

    @EntityGraph(attributePaths = {"job", "job.employer", "jobSeeker", "jobSeeker.user", "resume"})
    Page<JobApplication> findByJobSeekerId(Long jobSeekerId, Pageable pageable);

    @EntityGraph(attributePaths = {"job", "job.employer", "jobSeeker", "jobSeeker.user", "resume"})
    Page<JobApplication> findByJobId(Long jobId, Pageable pageable);

    @EntityGraph(attributePaths = {"job", "job.employer", "jobSeeker", "jobSeeker.user", "resume"})
    Page<JobApplication> findByJobIdAndStatus(Long jobId, ApplicationStatus status, Pageable pageable);

    long countByJobId(Long jobId);

    long countByStatus(ApplicationStatus status);
}
