package com.jobportal.repository;

import com.jobportal.entity.Job;
import com.jobportal.entity.enums.JobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.lang.Nullable;

public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {

    @Override
    @EntityGraph(attributePaths = {"employer"})
    Page<Job> findAll(@Nullable Specification<Job> spec, Pageable pageable);

    @EntityGraph(attributePaths = {"employer"})
    Page<Job> findByEmployerId(Long employerId, Pageable pageable);

    @EntityGraph(attributePaths = {"employer"})
    Page<Job> findByStatus(JobStatus status, Pageable pageable);

    long countByStatus(JobStatus status);

    long countByEmployerId(Long employerId);
}
