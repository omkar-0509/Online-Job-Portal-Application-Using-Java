package com.jobportal.service;

import com.jobportal.dto.request.ApplicationStatusUpdateRequest;
import com.jobportal.dto.request.JobApplicationRequest;
import com.jobportal.dto.response.JobApplicationResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobApplication;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.Resume;
import com.jobportal.entity.enums.ApplicationStatus;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.exception.BadRequestException;
import com.jobportal.exception.DuplicateResourceException;
import com.jobportal.exception.ForbiddenException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.ResumeRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobApplicationService {

    private final JobApplicationRepository jobApplicationRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final JobSeekerProfileService jobSeekerProfileService;
    private final JobService jobService;
    private final EmployerProfileService employerProfileService;

    public JobApplicationService(
            JobApplicationRepository jobApplicationRepository,
            JobRepository jobRepository,
            ResumeRepository resumeRepository,
            JobSeekerProfileService jobSeekerProfileService,
            JobService jobService,
            EmployerProfileService employerProfileService
    ) {
        this.jobApplicationRepository = jobApplicationRepository;
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.jobSeekerProfileService = jobSeekerProfileService;
        this.jobService = jobService;
        this.employerProfileService = employerProfileService;
    }

    @Transactional
    public JobApplicationResponse applyToJob(Long jobSeekerUserId, JobApplicationRequest request) {
        JobSeekerProfile jobSeeker = jobSeekerProfileService.findProfileByUserId(jobSeekerUserId);
        Job job = jobRepository.findById(request.jobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (job.getStatus() != JobStatus.OPEN) {
            throw new BadRequestException("Applications are only accepted for open jobs");
        }

        if (jobApplicationRepository.existsByJobIdAndJobSeekerId(job.getId(), jobSeeker.getId())) {
            throw new DuplicateResourceException("You have already applied to this job");
        }

        Resume resume = resolveResume(jobSeeker.getId(), request.resumeId());

        JobApplication application = new JobApplication();
        application.setJob(job);
        application.setJobSeeker(jobSeeker);
        application.setResume(resume);
        application.setCoverLetter(request.coverLetter());
        application.setStatus(ApplicationStatus.APPLIED);

        return JobApplicationResponse.from(jobApplicationRepository.save(application));
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobApplicationResponse> getMyApplications(Long jobSeekerUserId, Pageable pageable) {
        JobSeekerProfile jobSeeker = jobSeekerProfileService.findProfileByUserId(jobSeekerUserId);
        Page<JobApplicationResponse> page = jobApplicationRepository.findByJobSeekerId(jobSeeker.getId(), pageable)
                .map(JobApplicationResponse::from);
        return PagedResponse.from(page);
    }

    @Transactional
    public JobApplicationResponse withdrawApplication(Long jobSeekerUserId, Long applicationId) {
        JobSeekerProfile jobSeeker = jobSeekerProfileService.findProfileByUserId(jobSeekerUserId);
        JobApplication application = jobApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getJobSeeker().getId().equals(jobSeeker.getId())) {
            throw new ForbiddenException("You do not have permission to withdraw this application");
        }
        if (application.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Application is already withdrawn");
        }

        application.setStatus(ApplicationStatus.WITHDRAWN);
        return JobApplicationResponse.from(jobApplicationRepository.save(application));
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobApplicationResponse> getApplicationsForJob(
            Long employerUserId,
            Long jobId,
            ApplicationStatus status,
            Pageable pageable
    ) {
        Job job = jobService.findOwnedJob(employerUserId, jobId);
        Page<JobApplication> page = (status != null)
                ? jobApplicationRepository.findByJobIdAndStatus(job.getId(), status, pageable)
                : jobApplicationRepository.findByJobId(job.getId(), pageable);
        return PagedResponse.from(page.map(JobApplicationResponse::from));
    }

    @Transactional
    public JobApplicationResponse updateApplicationStatus(
            Long employerUserId,
            Long applicationId,
            ApplicationStatusUpdateRequest request
    ) {
        Long employerProfileId = employerProfileService.findProfileByUserId(employerUserId).getId();
        JobApplication application = jobApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getJob().getEmployer().getId().equals(employerProfileId)) {
            throw new ForbiddenException("You do not have permission to update this application");
        }
        if (application.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Cannot change status of a withdrawn application");
        }
        if (request.status() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Employers cannot set application status to WITHDRAWN");
        }

        application.setStatus(request.status());
        if (request.employerNotes() != null) {
            application.setEmployerNotes(request.employerNotes());
        }

        return JobApplicationResponse.from(jobApplicationRepository.save(application));
    }

    private Resume resolveResume(Long jobSeekerId, Long requestedResumeId) {
        if (requestedResumeId != null) {
            return resumeRepository.findByIdAndJobSeekerId(requestedResumeId, jobSeekerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Selected resume not found"));
        }
        return resumeRepository.findByJobSeekerIdAndPrimaryTrue(jobSeekerId).orElse(null);
    }
}
