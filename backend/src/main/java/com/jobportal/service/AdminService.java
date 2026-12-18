package com.jobportal.service;

import com.jobportal.dto.request.EmployerVerificationRequest;
import com.jobportal.dto.request.UserStatusUpdateRequest;
import com.jobportal.dto.response.AdminDashboardResponse;
import com.jobportal.dto.response.EmployerProfileResponse;
import com.jobportal.dto.response.JobResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.dto.response.UserSummaryResponse;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.Job;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.ContactMessageStatus;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.UserRole;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.ContactMessageRepository;
import com.jobportal.repository.EmployerProfileRepository;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final EmployerProfileRepository employerProfileRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final ContactMessageRepository contactMessageRepository;

    public AdminService(
            UserRepository userRepository,
            EmployerProfileRepository employerProfileRepository,
            JobRepository jobRepository,
            JobApplicationRepository jobApplicationRepository,
            ContactMessageRepository contactMessageRepository
    ) {
        this.userRepository = userRepository;
        this.employerProfileRepository = employerProfileRepository;
        this.jobRepository = jobRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.contactMessageRepository = contactMessageRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboardSummary() {
        return new AdminDashboardResponse(
                userRepository.count(),
                userRepository.countByRole(UserRole.JOB_SEEKER),
                userRepository.countByRole(UserRole.EMPLOYER),
                employerProfileRepository.countByVerified(true),
                employerProfileRepository.countByVerified(false),
                jobRepository.count(),
                jobRepository.countByStatus(JobStatus.OPEN),
                jobApplicationRepository.count(),
                contactMessageRepository.countByStatus(ContactMessageStatus.NEW)
        );
    }

    @Transactional(readOnly = true)
    public PagedResponse<UserSummaryResponse> getUsers(UserRole role, Pageable pageable) {
        Page<User> page = (role != null)
                ? userRepository.findByRole(role, pageable)
                : userRepository.findAll(pageable);
        return PagedResponse.from(page.map(UserSummaryResponse::from));
    }

    @Transactional
    public UserSummaryResponse updateUserStatus(Long userId, UserStatusUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setStatus(request.status());
        return UserSummaryResponse.from(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public PagedResponse<EmployerProfileResponse> getEmployers(Boolean verified, Pageable pageable) {
        Page<EmployerProfile> page = (verified != null)
                ? employerProfileRepository.findByVerified(verified, pageable)
                : employerProfileRepository.findAll(pageable);
        return PagedResponse.from(page.map(EmployerProfileResponse::from));
    }

    @Transactional
    public EmployerProfileResponse verifyEmployer(Long employerId, EmployerVerificationRequest request) {
        EmployerProfile employer = employerProfileRepository.findById(employerId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found"));
        employer.setVerified(request.verified());
        return EmployerProfileResponse.from(employerProfileRepository.save(employer));
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> getAllJobs(JobStatus status, Pageable pageable) {
        Page<Job> page = (status != null)
                ? jobRepository.findByStatus(status, pageable)
                : jobRepository.findAll(pageable);
        return PagedResponse.from(page.map(JobResponse::from));
    }

    @Transactional
    public JobResponse updateJobStatus(Long jobId, JobStatus status) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        job.setStatus(status);
        return JobResponse.from(jobRepository.save(job));
    }
}
