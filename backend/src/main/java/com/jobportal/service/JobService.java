package com.jobportal.service;

import com.jobportal.dto.request.JobRequest;
import com.jobportal.dto.response.JobResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.Job;
import com.jobportal.entity.enums.ExperienceLevel;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.JobType;
import com.jobportal.entity.enums.WorkMode;
import com.jobportal.exception.ForbiddenException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.JobRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final EmployerProfileService employerProfileService;

    public JobService(JobRepository jobRepository, EmployerProfileService employerProfileService) {
        this.jobRepository = jobRepository;
        this.employerProfileService = employerProfileService;
    }

    @Transactional
    public JobResponse createJob(Long employerUserId, JobRequest request) {
        EmployerProfile employer = employerProfileService.findProfileByUserId(employerUserId);
        Job job = new Job();
        job.setEmployer(employer);
        applyJobFields(job, request);
        job.setStatus(request.status() != null ? request.status() : JobStatus.OPEN);
        return JobResponse.from(jobRepository.save(job));
    }

    @Transactional
    public JobResponse updateJob(Long employerUserId, Long jobId, JobRequest request) {
        Job job = findOwnedJob(employerUserId, jobId);
        applyJobFields(job, request);
        if (request.status() != null) {
            job.setStatus(request.status());
        }
        return JobResponse.from(jobRepository.save(job));
    }

    @Transactional
    public void deleteJob(Long employerUserId, Long jobId) {
        Job job = findOwnedJob(employerUserId, jobId);
        jobRepository.delete(job);
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> getEmployerJobs(Long employerUserId, Pageable pageable) {
        EmployerProfile employer = employerProfileService.findProfileByUserId(employerUserId);
        Page<JobResponse> page = jobRepository.findByEmployerId(employer.getId(), pageable)
                .map(JobResponse::from);
        return PagedResponse.from(page);
    }

    @Transactional(readOnly = true)
    public JobResponse getPublicJobById(Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (job.getStatus() == JobStatus.DRAFT) {
            throw new ResourceNotFoundException("Job not found");
        }
        return JobResponse.from(job);
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> searchPublicJobs(
            String keyword,
            String location,
            String category,
            JobType jobType,
            WorkMode workMode,
            ExperienceLevel experienceLevel,
            BigDecimal minSalary,
            BigDecimal maxSalary,
            Pageable pageable
    ) {
        Specification<Job> spec = JobSpecification.filterOpenJobs(
                keyword, location, category, jobType, workMode, experienceLevel, minSalary, maxSalary
        );
        Page<JobResponse> page = jobRepository.findAll(spec, pageable).map(JobResponse::from);
        return PagedResponse.from(page);
    }

    public Job findOwnedJob(Long employerUserId, Long jobId) {
        EmployerProfile employer = employerProfileService.findProfileByUserId(employerUserId);
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (!job.getEmployer().getId().equals(employer.getId())) {
            throw new ForbiddenException("You do not have permission to manage this job posting");
        }
        return job;
    }

    private void applyJobFields(Job job, JobRequest request) {
        job.setTitle(request.title().trim());
        job.setDescription(request.description().trim());
        job.setRequirements(request.requirements());
        job.setResponsibilities(request.responsibilities());
        job.setCategory(request.category().trim());
        job.setLocation(request.location().trim());
        job.setJobType(request.jobType());
        job.setWorkMode(request.workMode());
        job.setExperienceLevel(request.experienceLevel());
        job.setMinSalary(request.minSalary());
        job.setMaxSalary(request.maxSalary());
        job.setSalaryCurrency(
                request.salaryCurrency() != null && !request.salaryCurrency().isBlank()
                        ? request.salaryCurrency().trim().toUpperCase()
                        : "USD"
        );
        job.setSkillsRequired(request.skillsRequired());
        job.setOpeningsCount(request.openingsCount() != null ? request.openingsCount() : 1);
        job.setApplicationDeadline(request.applicationDeadline());
    }
}
