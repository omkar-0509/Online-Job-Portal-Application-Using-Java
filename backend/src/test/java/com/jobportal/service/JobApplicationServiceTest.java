package com.jobportal.service;

import com.jobportal.dto.request.ApplicationStatusUpdateRequest;
import com.jobportal.dto.request.JobApplicationRequest;
import com.jobportal.dto.response.JobApplicationResponse;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobApplication;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.Resume;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.ApplicationStatus;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.exception.BadRequestException;
import com.jobportal.exception.DuplicateResourceException;
import com.jobportal.exception.ForbiddenException;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.ResumeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JobApplicationServiceTest {

    @Mock
    private JobApplicationRepository jobApplicationRepository;
    @Mock
    private JobRepository jobRepository;
    @Mock
    private ResumeRepository resumeRepository;
    @Mock
    private JobSeekerProfileService jobSeekerProfileService;
    @Mock
    private JobService jobService;
    @Mock
    private EmployerProfileService employerProfileService;

    @InjectMocks
    private JobApplicationService jobApplicationService;

    private JobSeekerProfile seeker;
    private EmployerProfile employer;
    private Job openJob;
    private Resume primaryResume;

    @BeforeEach
    void setUp() {
        User seekerUser = new User();
        seekerUser.setId(1L);
        seekerUser.setFullName("Alex Rivera");
        seekerUser.setEmail("alex@example.com");

        seeker = new JobSeekerProfile();
        seeker.setId(10L);
        seeker.setUser(seekerUser);

        employer = new EmployerProfile();
        employer.setId(20L);
        employer.setCompanyName("Acme Tech");

        openJob = new Job();
        openJob.setId(50L);
        openJob.setEmployer(employer);
        openJob.setTitle("Backend Engineer");
        openJob.setStatus(JobStatus.OPEN);

        primaryResume = new Resume();
        primaryResume.setId(7L);
        primaryResume.setJobSeeker(seeker);
        primaryResume.setFileName("resume.pdf");
    }

    @Test
    void applyToJob_usesPrimaryResumeWhenNotSpecified() {
        when(jobSeekerProfileService.findProfileByUserId(1L)).thenReturn(seeker);
        when(jobRepository.findById(50L)).thenReturn(Optional.of(openJob));
        when(jobApplicationRepository.existsByJobIdAndJobSeekerId(50L, 10L)).thenReturn(false);
        when(resumeRepository.findByJobSeekerIdAndPrimaryTrue(10L)).thenReturn(Optional.of(primaryResume));
        when(jobApplicationRepository.save(any(JobApplication.class))).thenAnswer(inv -> {
            JobApplication app = inv.getArgument(0);
            app.setId(99L);
            return app;
        });

        JobApplicationResponse response = jobApplicationService.applyToJob(
                1L, new JobApplicationRequest(50L, null, "Excited to apply")
        );

        assertThat(response.id()).isEqualTo(99L);
        assertThat(response.resumeId()).isEqualTo(7L);
        assertThat(response.status()).isEqualTo(ApplicationStatus.APPLIED);
    }

    @Test
    void applyToJob_closedJobRejected() {
        openJob.setStatus(JobStatus.CLOSED);
        when(jobSeekerProfileService.findProfileByUserId(1L)).thenReturn(seeker);
        when(jobRepository.findById(50L)).thenReturn(Optional.of(openJob));

        assertThatThrownBy(() -> jobApplicationService.applyToJob(1L, new JobApplicationRequest(50L, null, null)))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void applyToJob_duplicateRejected() {
        when(jobSeekerProfileService.findProfileByUserId(1L)).thenReturn(seeker);
        when(jobRepository.findById(50L)).thenReturn(Optional.of(openJob));
        when(jobApplicationRepository.existsByJobIdAndJobSeekerId(50L, 10L)).thenReturn(true);

        assertThatThrownBy(() -> jobApplicationService.applyToJob(1L, new JobApplicationRequest(50L, null, null)))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    void withdrawApplication_ownerSucceedsAndOtherForbidden() {
        JobApplication application = new JobApplication();
        application.setId(300L);
        application.setJob(openJob);
        application.setJobSeeker(seeker);
        application.setStatus(ApplicationStatus.APPLIED);

        when(jobSeekerProfileService.findProfileByUserId(1L)).thenReturn(seeker);
        when(jobApplicationRepository.findById(300L)).thenReturn(Optional.of(application));
        when(jobApplicationRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        JobApplicationResponse withdrawn = jobApplicationService.withdrawApplication(1L, 300L);
        assertThat(withdrawn.status()).isEqualTo(ApplicationStatus.WITHDRAWN);

        JobSeekerProfile otherSeeker = new JobSeekerProfile();
        otherSeeker.setId(999L);
        when(jobSeekerProfileService.findProfileByUserId(2L)).thenReturn(otherSeeker);

        assertThatThrownBy(() -> jobApplicationService.withdrawApplication(2L, 300L))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void updateApplicationStatus_employerOwnerUpdatesStatusAndRejectsWithdrawn() {
        JobApplication application = new JobApplication();
        application.setId(301L);
        application.setJob(openJob);
        application.setJobSeeker(seeker);
        application.setStatus(ApplicationStatus.APPLIED);

        when(employerProfileService.findProfileByUserId(2L)).thenReturn(employer);
        when(jobApplicationRepository.findById(301L)).thenReturn(Optional.of(application));
        when(jobApplicationRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        JobApplicationResponse updated = jobApplicationService.updateApplicationStatus(
                2L, 301L, new ApplicationStatusUpdateRequest(ApplicationStatus.SHORTLISTED, "Strong Java skills")
        );
        assertThat(updated.status()).isEqualTo(ApplicationStatus.SHORTLISTED);
        assertThat(updated.employerNotes()).isEqualTo("Strong Java skills");

        assertThatThrownBy(() -> jobApplicationService.updateApplicationStatus(
                2L, 301L, new ApplicationStatusUpdateRequest(ApplicationStatus.WITHDRAWN, null)
        )).isInstanceOf(BadRequestException.class);
    }
}
