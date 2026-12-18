package com.jobportal.service;

import com.jobportal.dto.request.EmployerVerificationRequest;
import com.jobportal.dto.request.UserStatusUpdateRequest;
import com.jobportal.dto.response.AdminDashboardResponse;
import com.jobportal.dto.response.EmployerProfileResponse;
import com.jobportal.dto.response.JobResponse;
import com.jobportal.dto.response.UserSummaryResponse;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.Job;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.AccountStatus;
import com.jobportal.entity.enums.ContactMessageStatus;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.UserRole;
import com.jobportal.repository.ContactMessageRepository;
import com.jobportal.repository.EmployerProfileRepository;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private EmployerProfileRepository employerProfileRepository;
    @Mock
    private JobRepository jobRepository;
    @Mock
    private JobApplicationRepository jobApplicationRepository;
    @Mock
    private ContactMessageRepository contactMessageRepository;

    @InjectMocks
    private AdminService adminService;

    @Test
    void getDashboardSummary_aggregatesCounts() {
        when(userRepository.count()).thenReturn(20L);
        when(userRepository.countByRole(UserRole.JOB_SEEKER)).thenReturn(12L);
        when(userRepository.countByRole(UserRole.EMPLOYER)).thenReturn(7L);
        when(employerProfileRepository.countByVerified(true)).thenReturn(5L);
        when(employerProfileRepository.countByVerified(false)).thenReturn(2L);
        when(jobRepository.count()).thenReturn(15L);
        when(jobRepository.countByStatus(JobStatus.OPEN)).thenReturn(11L);
        when(jobApplicationRepository.count()).thenReturn(30L);
        when(contactMessageRepository.countByStatus(ContactMessageStatus.NEW)).thenReturn(3L);

        AdminDashboardResponse summary = adminService.getDashboardSummary();

        assertThat(summary.totalUsers()).isEqualTo(20L);
        assertThat(summary.totalJobSeekers()).isEqualTo(12L);
        assertThat(summary.totalEmployers()).isEqualTo(7L);
        assertThat(summary.verifiedEmployers()).isEqualTo(5L);
        assertThat(summary.pendingVerificationEmployers()).isEqualTo(2L);
        assertThat(summary.openJobs()).isEqualTo(11L);
        assertThat(summary.totalApplications()).isEqualTo(30L);
        assertThat(summary.newContactMessages()).isEqualTo(3L);
    }

    @Test
    void updateUserStatus_verifyEmployer_andUpdateJobStatus() {
        User user = new User();
        user.setId(5L);
        user.setEmail("u@test.com");
        user.setFullName("User");
        user.setRole(UserRole.JOB_SEEKER);
        user.setStatus(AccountStatus.ACTIVE);

        EmployerProfile employer = new EmployerProfile();
        employer.setId(8L);
        employer.setUser(user);
        employer.setCompanyName("Acme");
        employer.setVerified(false);

        Job job = new Job();
        job.setId(12L);
        job.setEmployer(employer);
        job.setTitle("Dev");
        job.setStatus(JobStatus.OPEN);

        when(userRepository.findById(5L)).thenReturn(Optional.of(user));
        when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(employerProfileRepository.findById(8L)).thenReturn(Optional.of(employer));
        when(employerProfileRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(jobRepository.findById(12L)).thenReturn(Optional.of(job));
        when(jobRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        UserSummaryResponse userResp = adminService.updateUserStatus(5L, new UserStatusUpdateRequest(AccountStatus.SUSPENDED));
        assertThat(userResp.status()).isEqualTo(AccountStatus.SUSPENDED);

        EmployerProfileResponse empResp = adminService.verifyEmployer(8L, new EmployerVerificationRequest(true));
        assertThat(empResp.verified()).isTrue();

        JobResponse jobResp = adminService.updateJobStatus(12L, JobStatus.CLOSED);
        assertThat(jobResp.status()).isEqualTo(JobStatus.CLOSED);
    }
}
