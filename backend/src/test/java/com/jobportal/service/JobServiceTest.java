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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

    @Mock
    private JobRepository jobRepository;
    @Mock
    private EmployerProfileService employerProfileService;

    @InjectMocks
    private JobService jobService;

    private EmployerProfile ownerEmployer;
    private EmployerProfile otherEmployer;
    private Job existingJob;

    @BeforeEach
    void setUp() {
        ownerEmployer = new EmployerProfile();
        ownerEmployer.setId(100L);
        ownerEmployer.setCompanyName("Acme Tech");
        ownerEmployer.setVerified(true);

        otherEmployer = new EmployerProfile();
        otherEmployer.setId(200L);
        otherEmployer.setCompanyName("Other Corp");

        existingJob = new Job();
        existingJob.setId(1L);
        existingJob.setEmployer(ownerEmployer);
        existingJob.setTitle("Java Engineer");
        existingJob.setDescription("Build APIs");
        existingJob.setCategory("Engineering");
        existingJob.setLocation("Remote");
        existingJob.setJobType(JobType.FULL_TIME);
        existingJob.setWorkMode(WorkMode.REMOTE);
        existingJob.setExperienceLevel(ExperienceLevel.MID);
        existingJob.setStatus(JobStatus.OPEN);
    }

    @Test
    void createJob_setsDefaultsAndReturnsDto() {
        JobRequest request = new JobRequest(
                "Senior Java Engineer", "Backend services", "5+ years", "Lead design",
                "Software Engineering", "Remote", JobType.FULL_TIME, WorkMode.REMOTE,
                ExperienceLevel.SENIOR, BigDecimal.valueOf(120000), BigDecimal.valueOf(160000),
                null, "Java,Spring Boot", 2, LocalDate.now().plusDays(30), null
        );
        when(employerProfileService.findProfileByUserId(10L)).thenReturn(ownerEmployer);
        when(jobRepository.save(any(Job.class))).thenAnswer(inv -> {
            Job saved = inv.getArgument(0);
            saved.setId(55L);
            return saved;
        });

        JobResponse response = jobService.createJob(10L, request);

        assertThat(response.id()).isEqualTo(55L);
        assertThat(response.companyName()).isEqualTo("Acme Tech");
        assertThat(response.salaryCurrency()).isEqualTo("USD");
        assertThat(response.status()).isEqualTo(JobStatus.OPEN);
    }

    @Test
    void updateJob_ownerSucceeds() {
        JobRequest request = new JobRequest(
                "Staff Java Engineer", "Updated description", null, null,
                "Engineering", "Austin, TX", JobType.FULL_TIME, WorkMode.HYBRID,
                ExperienceLevel.LEAD, BigDecimal.valueOf(150000), BigDecimal.valueOf(190000),
                "usd", "Java", 1, null, JobStatus.PAUSED
        );
        when(employerProfileService.findProfileByUserId(10L)).thenReturn(ownerEmployer);
        when(jobRepository.findById(1L)).thenReturn(Optional.of(existingJob));
        when(jobRepository.save(any(Job.class))).thenAnswer(inv -> inv.getArgument(0));

        JobResponse response = jobService.updateJob(10L, 1L, request);

        assertThat(response.title()).isEqualTo("Staff Java Engineer");
        assertThat(response.status()).isEqualTo(JobStatus.PAUSED);
        assertThat(response.salaryCurrency()).isEqualTo("USD");
    }

    @Test
    void updateJob_nonOwnerThrowsForbidden() {
        JobRequest request = new JobRequest(
                "Title", "Desc", null, null, "Eng", "Remote",
                JobType.FULL_TIME, WorkMode.REMOTE, ExperienceLevel.MID,
                null, null, null, null, 1, null, null
        );
        when(employerProfileService.findProfileByUserId(20L)).thenReturn(otherEmployer);
        when(jobRepository.findById(1L)).thenReturn(Optional.of(existingJob));

        assertThatThrownBy(() -> jobService.updateJob(20L, 1L, request))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void deleteJob_ownerDeletesSuccessfully() {
        when(employerProfileService.findProfileByUserId(10L)).thenReturn(ownerEmployer);
        when(jobRepository.findById(1L)).thenReturn(Optional.of(existingJob));

        jobService.deleteJob(10L, 1L);

        verify(jobRepository).delete(existingJob);
    }

    @Test
    void searchAndGetPublicJob() {
        Pageable pageable = PageRequest.of(0, 10);
        when(jobRepository.findAll(any(Specification.class), eq(pageable)))
                .thenReturn(new PageImpl<>(List.of(existingJob), pageable, 1));
        when(jobRepository.findById(1L)).thenReturn(Optional.of(existingJob));
        when(jobRepository.findById(999L)).thenReturn(Optional.empty());

        PagedResponse<JobResponse> page = jobService.searchPublicJobs(
                "Java", null, null, null, null, null, null, null, pageable
        );
        assertThat(page.totalElements()).isEqualTo(1);
        assertThat(page.content().getFirst().title()).isEqualTo("Java Engineer");

        assertThat(jobService.getPublicJobById(1L).id()).isEqualTo(1L);
        assertThatThrownBy(() -> jobService.getPublicJobById(999L))
                .isInstanceOf(ResourceNotFoundException.class);

        existingJob.setStatus(JobStatus.DRAFT);
        assertThatThrownBy(() -> jobService.getPublicJobById(1L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
