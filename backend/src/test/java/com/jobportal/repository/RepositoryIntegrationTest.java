package com.jobportal.repository;

import com.jobportal.config.JpaAuditingConfig;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobApplication;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.SavedJob;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.AccountStatus;
import com.jobportal.entity.enums.ExperienceLevel;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.JobType;
import com.jobportal.entity.enums.UserRole;
import com.jobportal.entity.enums.WorkMode;
import com.jobportal.service.JobSpecification;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
@ActiveProfiles("test")
@Import(JpaAuditingConfig.class)
class RepositoryIntegrationTest {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private EmployerProfileRepository employerProfileRepository;
    @Autowired
    private JobSeekerProfileRepository jobSeekerProfileRepository;
    @Autowired
    private JobRepository jobRepository;
    @Autowired
    private JobApplicationRepository jobApplicationRepository;
    @Autowired
    private SavedJobRepository savedJobRepository;

    @Test
    void persistsEntitiesEnforcesUniqueConstraintsAndFiltersJobs() {
        User employerUser = saveUser("hr@acme.test", UserRole.EMPLOYER, "HR Lead");
        EmployerProfile employer = new EmployerProfile();
        employer.setUser(employerUser);
        employer.setCompanyName("Acme Cloud");
        employer.setVerified(true);
        employer = employerProfileRepository.saveAndFlush(employer);

        User seekerUser = saveUser("dev@example.test", UserRole.JOB_SEEKER, "Dev Seeker");
        JobSeekerProfile seeker = new JobSeekerProfile();
        seeker.setUser(seekerUser);
        seeker.setLocation("Remote");
        seeker = jobSeekerProfileRepository.saveAndFlush(seeker);

        Job openRemoteJob = createJob(employer, "Senior Java Backend", "Engineering", "Remote",
                JobType.FULL_TIME, WorkMode.REMOTE, ExperienceLevel.SENIOR,
                BigDecimal.valueOf(130000), BigDecimal.valueOf(170000), JobStatus.OPEN);
        createJob(employer, "Draft Intern", "Engineering", "Austin, TX",
                JobType.INTERNSHIP, WorkMode.ONSITE, ExperienceLevel.ENTRY,
                BigDecimal.valueOf(40000), BigDecimal.valueOf(50000), JobStatus.DRAFT);

        Page<Job> filtered = jobRepository.findAll(
                JobSpecification.filterOpenJobs(
                        "Java", "Remote", "Engineering",
                        JobType.FULL_TIME, WorkMode.REMOTE, ExperienceLevel.SENIOR,
                        BigDecimal.valueOf(120000), BigDecimal.valueOf(180000)
                ),
                PageRequest.of(0, 10)
        );
        assertThat(filtered.getTotalElements()).isEqualTo(1);
        assertThat(filtered.getContent().getFirst().getTitle()).isEqualTo("Senior Java Backend");
        assertThat(filtered.getContent().getFirst().getCreatedAt()).isNotNull();

        SavedJob savedJob = new SavedJob();
        savedJob.setJob(openRemoteJob);
        savedJob.setJobSeeker(seeker);
        savedJobRepository.saveAndFlush(savedJob);
        assertThat(savedJobRepository.existsByJobIdAndJobSeekerId(openRemoteJob.getId(), seeker.getId())).isTrue();

        JobApplication app = new JobApplication();
        app.setJob(openRemoteJob);
        app.setJobSeeker(seeker);
        jobApplicationRepository.saveAndFlush(app);

        JobApplication duplicateApp = new JobApplication();
        duplicateApp.setJob(openRemoteJob);
        duplicateApp.setJobSeeker(seeker);
        assertThatThrownBy(() -> jobApplicationRepository.saveAndFlush(duplicateApp))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    private User saveUser(String email, UserRole role, String fullName) {
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash("hashed");
        user.setFullName(fullName);
        user.setRole(role);
        user.setStatus(AccountStatus.ACTIVE);
        return userRepository.saveAndFlush(user);
    }

    private Job createJob(
            EmployerProfile employer,
            String title,
            String category,
            String location,
            JobType jobType,
            WorkMode workMode,
            ExperienceLevel level,
            BigDecimal minSalary,
            BigDecimal maxSalary,
            JobStatus status
    ) {
        Job job = new Job();
        job.setEmployer(employer);
        job.setTitle(title);
        job.setDescription("Description for " + title);
        job.setCategory(category);
        job.setLocation(location);
        job.setJobType(jobType);
        job.setWorkMode(workMode);
        job.setExperienceLevel(level);
        job.setMinSalary(minSalary);
        job.setMaxSalary(maxSalary);
        job.setStatus(status);
        return jobRepository.saveAndFlush(job);
    }
}
