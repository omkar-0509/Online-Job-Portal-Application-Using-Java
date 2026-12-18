package com.jobportal.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.jobportal.dto.request.ApplicationStatusUpdateRequest;
import com.jobportal.dto.request.JobApplicationRequest;
import com.jobportal.dto.request.JobSeekerProfileUpdateRequest;
import com.jobportal.entity.enums.ApplicationStatus;
import com.jobportal.entity.enums.JobStatus;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class JobSeekerWorkflowIntegrationTest extends IntegrationTestSupport {

    @Test
    void profileResumeApplySavedJobsAndEmployerReviewWorkflow() throws Exception {
        String empToken = registerEmployerAndGetToken("emp@acme.test", "Acme Tech");
        String seekerToken = registerJobSeekerAndGetToken("seeker@example.test", "Alex Rivera");
        Long jobId = createJobAsEmployer(empToken, "Backend Engineer", JobStatus.OPEN);

        mockMvc.perform(get("/api/v1/job-seeker/profile")
                        .header("Authorization", "Bearer " + empToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/v1/job-seeker/profile")
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new JobSeekerProfileUpdateRequest(
                                "Alex Rivera", "+1-555-7777", "Senior Java Engineer", "Experienced backend dev",
                                "Austin, TX", "Java,Spring Boot,MySQL", 5, "B.S. CS", "Backend Engineer",
                                BigDecimal.valueOf(140000), null, null, null, true
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skills").value("Java,Spring Boot,MySQL"));

        MockMultipartFile invalidFile = new MockMultipartFile(
                "file", "bad.txt", "text/plain", "not a pdf".getBytes()
        );
        mockMvc.perform(multipart("/api/v1/resumes")
                        .file(invalidFile)
                        .param("title", "Invalid")
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isBadRequest());

        MockMultipartFile pdfFile = new MockMultipartFile(
                "file", "alex_resume.pdf", "application/pdf", "%PDF-1.4 sample content".getBytes()
        );
        MvcResult resumeRes = mockMvc.perform(multipart("/api/v1/resumes")
                        .file(pdfFile)
                        .param("title", "Primary Java Resume")
                        .param("primary", "true")
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.primary").value(true))
                .andReturn();
        Long resumeId = objectMapper.readTree(resumeRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/v1/resumes/{resumeId}/download", resumeId)
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isOk());

        MvcResult appRes = mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new JobApplicationRequest(
                                jobId, resumeId, "Looking forward to joining Acme Tech"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("APPLIED"))
                .andReturn();
        JsonNode appJson = objectMapper.readTree(appRes.getResponse().getContentAsString());
        Long applicationId = appJson.get("id").asLong();

        mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new JobApplicationRequest(
                                jobId, resumeId, "Duplicate"
                        ))))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/v1/employer/jobs/{jobId}/applications", jobId)
                        .header("Authorization", "Bearer " + empToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        mockMvc.perform(get("/api/v1/employer/applications/{applicationId}/resume/download", applicationId)
                        .header("Authorization", "Bearer " + empToken))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/employer/applications/{applicationId}/status", applicationId)
                        .header("Authorization", "Bearer " + empToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ApplicationStatusUpdateRequest(
                                ApplicationStatus.SHORTLISTED, "Schedule technical screen"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHORTLISTED"));

        mockMvc.perform(post("/api/v1/saved-jobs/{jobId}", jobId)
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/saved-jobs/{jobId}", jobId)
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/v1/saved-jobs")
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        mockMvc.perform(delete("/api/v1/saved-jobs/{jobId}", jobId)
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(patch("/api/v1/applications/{applicationId}/withdraw", applicationId)
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WITHDRAWN"));
    }
}
