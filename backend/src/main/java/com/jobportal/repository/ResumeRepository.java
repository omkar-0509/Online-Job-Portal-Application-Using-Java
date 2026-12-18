package com.jobportal.repository;

import com.jobportal.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {

    List<Resume> findByJobSeekerIdOrderByPrimaryDescCreatedAtDesc(Long jobSeekerId);

    Optional<Resume> findByIdAndJobSeekerId(Long id, Long jobSeekerId);

    Optional<Resume> findByJobSeekerIdAndPrimaryTrue(Long jobSeekerId);
}
