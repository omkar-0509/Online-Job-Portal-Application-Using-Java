package com.jobportal.repository;

import com.jobportal.entity.SavedJob;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {

    boolean existsByJobIdAndJobSeekerId(Long jobId, Long jobSeekerId);

    Optional<SavedJob> findByJobIdAndJobSeekerId(Long jobId, Long jobSeekerId);

    @EntityGraph(attributePaths = {"job", "job.employer"})
    Page<SavedJob> findByJobSeekerId(Long jobSeekerId, Pageable pageable);
}
