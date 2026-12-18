package com.jobportal.controller;

import com.jobportal.dto.request.EmployerProfileUpdateRequest;
import com.jobportal.dto.request.JobRequest;
import com.jobportal.entity.enums.ExperienceLevel;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.JobType;
import com.jobportal.entity.enums.WorkMode;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.math.BigDecimal;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class JobAndEmployerControllerIntegrationTest extends IntegrationTestSupport {

    @Test
    void employerJobCrudOwnershipValidationAndPublicSearch() throws Exception {
        String emp1Token = registerEmployerAndGetToken("emp1@acme.test", "Acme Tech");
        String emp2Token = registerEmployerAndGetToken("emp2@other.test", "Other Corp");
        String seekerToken = registerJobSeekerAndGetToken("seeker@example.test", "Job Seeker");

        Long openJobId = createJobAsEmployer(emp1Token, "Principal Java Engineer", JobStatus.OPEN);
        Long draftJobId = createJobAsEmployer(emp1Token, "Internal Draft Role", JobStatus.DRAFT);

        mockMvc.perform(get("/api/v1/jobs/{jobId}", draftJobId))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/jobs")
                        .param("keyword", "Java")
                        .param("workMode", "REMOTE")
                        .param("minSalary", "120000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Principal Java Engineer"));

        mockMvc.perform(get("/api/v1/jobs/{jobId}", openJobId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyName").value("Acme Tech"));

        JobRequest invalidSalary = new JobRequest(
                "Bad Salary Job", "Desc", null, null, "Engineering", "Remote",
                JobType.FULL_TIME, WorkMode.REMOTE, ExperienceLevel.MID,
                BigDecimal.valueOf(200000), BigDecimal.valueOf(100000),
                "USD", "Java", 1, null, JobStatus.OPEN
        );
        mockMvc.perform(post("/api/v1/employer/jobs")
                        .header("Authorization", "Bearer " + emp1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidSalary)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/v1/employer/jobs")
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidSalary)))
                .andExpect(status().isForbidden());

        JobRequest validUpdate = new JobRequest(
                "Updated Java Engineer", "Updated Desc", null, null, "Engineering", "Remote",
                JobType.FULL_TIME, WorkMode.REMOTE, ExperienceLevel.SENIOR,
                BigDecimal.valueOf(140000), BigDecimal.valueOf(180000),
                "USD", "Java,Spring", 3, null, JobStatus.OPEN
        );

        mockMvc.perform(put("/api/v1/employer/jobs/{jobId}", openJobId)
                        .header("Authorization", "Bearer " + emp2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validUpdate)))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/v1/employer/jobs/{jobId}", openJobId)
                        .header("Authorization", "Bearer " + emp1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validUpdate)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated Java Engineer"));

        mockMvc.perform(put("/api/v1/employer/profile")
                        .header("Authorization", "Bearer " + emp1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new EmployerProfileUpdateRequest(
                                "Elena Vance", "+1-555-3333", "Acme Tech Global", "Cloud",
                                "201-500", "https://acme.test", "Austin, TX", "Enterprise software", null, 2018
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyName").value("Acme Tech Global"));

        mockMvc.perform(get("/api/v1/employer/profile")
                        .header("Authorization", "Bearer " + emp1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verified").value(false));

        mockMvc.perform(delete("/api/v1/employer/jobs/{jobId}", openJobId)
                        .header("Authorization", "Bearer " + emp1Token))
                .andExpect(status().isNoContent());

        mockMvc.perform(options("/api/v1/resumes")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "Authorization, Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));

        mockMvc.perform(get("/api/v1/jobs")
                        .header("Origin", "http://localhost:5173"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                .andExpect(header().string("Access-Control-Expose-Headers", "Content-Disposition"));
    }
}
