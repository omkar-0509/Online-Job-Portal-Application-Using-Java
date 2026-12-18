package com.jobportal.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobportal.dto.request.EmployerRegisterRequest;
import com.jobportal.dto.request.JobRequest;
import com.jobportal.dto.request.JobSeekerRegisterRequest;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.AccountStatus;
import com.jobportal.entity.enums.ExperienceLevel;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.JobType;
import com.jobportal.entity.enums.UserRole;
import com.jobportal.entity.enums.WorkMode;
import com.jobportal.repository.ContactMessageRepository;
import com.jobportal.repository.EmployerProfileRepository;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.JobSeekerProfileRepository;
import com.jobportal.repository.ResumeRepository;
import com.jobportal.repository.SavedJobRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtService;
import com.jobportal.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
abstract class IntegrationTestSupport {

    @Autowired
    protected MockMvc mockMvc;
    @Autowired
    protected ObjectMapper objectMapper;
    @Autowired
    protected PasswordEncoder passwordEncoder;
    @Autowired
    protected JwtService jwtService;
    @Autowired
    protected UserRepository userRepository;
    @Autowired
    protected JobSeekerProfileRepository jobSeekerProfileRepository;
    @Autowired
    protected EmployerProfileRepository employerProfileRepository;
    @Autowired
    protected JobRepository jobRepository;
    @Autowired
    protected ResumeRepository resumeRepository;
    @Autowired
    protected JobApplicationRepository jobApplicationRepository;
    @Autowired
    protected SavedJobRepository savedJobRepository;
    @Autowired
    protected ContactMessageRepository contactMessageRepository;

    @BeforeEach
    void cleanDatabase() {
        contactMessageRepository.deleteAll();
        savedJobRepository.deleteAll();
        jobApplicationRepository.deleteAll();
        resumeRepository.deleteAll();
        jobRepository.deleteAll();
        employerProfileRepository.deleteAll();
        jobSeekerProfileRepository.deleteAll();
        userRepository.deleteAll();
    }

    protected String registerJobSeekerAndGetToken(String email, String fullName) throws Exception {
        JobSeekerRegisterRequest req = new JobSeekerRegisterRequest(
                fullName, email, "StrongPass1", "+1-555-0100", "Java Developer", "Remote"
        );
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register/job-seeker")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();
        return extractToken(result);
    }

    protected String registerEmployerAndGetToken(String email, String companyName) throws Exception {
        EmployerRegisterRequest req = new EmployerRegisterRequest(
                "Hiring Manager", email, "StrongPass1", "+1-555-0200", companyName, "Software", "San Francisco, CA", "https://example.test"
        );
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register/employer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();
        return extractToken(result);
    }

    protected String createAdminAndGetToken(String email) {
        User admin = new User();
        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode("AdminPass1"));
        admin.setFullName("System Admin");
        admin.setRole(UserRole.ADMIN);
        admin.setStatus(AccountStatus.ACTIVE);
        User saved = userRepository.save(admin);
        return jwtService.generateToken(new UserPrincipal(saved));
    }

    protected Long createJobAsEmployer(String employerToken, String title, JobStatus status) throws Exception {
        JobRequest request = new JobRequest(
                title,
                "Detailed description for " + title,
                "Java 25, Spring Boot, MySQL",
                "Design and maintain REST APIs",
                "Software Engineering",
                "Remote, US",
                JobType.FULL_TIME,
                WorkMode.REMOTE,
                ExperienceLevel.SENIOR,
                BigDecimal.valueOf(130000),
                BigDecimal.valueOf(165000),
                "USD",
                "Java,Spring Boot,MySQL",
                2,
                LocalDate.now().plusDays(30),
                status
        );
        MvcResult result = mockMvc.perform(post("/api/v1/employer/jobs")
                        .header("Authorization", "Bearer " + employerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("id").asLong();
    }

    protected String extractToken(MvcResult result) throws Exception {
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("accessToken").asText();
    }
}
