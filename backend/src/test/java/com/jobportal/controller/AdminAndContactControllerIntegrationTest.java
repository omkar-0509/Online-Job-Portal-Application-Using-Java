package com.jobportal.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.jobportal.dto.request.ContactMessageReplyRequest;
import com.jobportal.dto.request.ContactMessageRequest;
import com.jobportal.dto.request.EmployerVerificationRequest;
import com.jobportal.dto.request.UserStatusUpdateRequest;
import com.jobportal.entity.enums.AccountStatus;
import com.jobportal.entity.enums.ContactMessageStatus;
import com.jobportal.entity.enums.JobStatus;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AdminAndContactControllerIntegrationTest extends IntegrationTestSupport {

    @Test
    void contactSubmissionAndAdminManagement() throws Exception {
        String empToken = registerEmployerAndGetToken("emp@acme.test", "Acme Tech");
        String seekerToken = registerJobSeekerAndGetToken("seeker@example.test", "Alex");
        String adminToken = createAdminAndGetToken("admin@jobportal.test");
        Long jobId = createJobAsEmployer(empToken, "Cloud Architect", JobStatus.OPEN);

        MvcResult contactRes = mockMvc.perform(post("/api/v1/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ContactMessageRequest(
                                "Visitor", "visitor@example.test", "Support", "Need help with account"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("NEW"))
                .andReturn();
        Long messageId = objectMapper.readTree(contactRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/v1/admin/dashboard"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").value(3))
                .andExpect(jsonPath("$.pendingVerificationEmployers").value(1))
                .andExpect(jsonPath("$.openJobs").value(1))
                .andExpect(jsonPath("$.newContactMessages").value(1));

        MvcResult employersRes = mockMvc.perform(get("/api/v1/admin/employers")
                        .param("verified", "false")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode empJson = objectMapper.readTree(employersRes.getResponse().getContentAsString());
        Long employerId = empJson.get("content").get(0).get("id").asLong();

        mockMvc.perform(patch("/api/v1/admin/employers/{employerId}/verify", employerId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new EmployerVerificationRequest(true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verified").value(true));

        mockMvc.perform(get("/api/v1/employers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        Long seekerUserId = userRepository.findByEmailIgnoreCase("seeker@example.test").orElseThrow().getId();
        mockMvc.perform(patch("/api/v1/admin/users/{userId}/status", seekerUserId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UserStatusUpdateRequest(AccountStatus.SUSPENDED))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUSPENDED"));

        mockMvc.perform(get("/api/v1/job-seeker/profile")
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(patch("/api/v1/admin/jobs/{jobId}/status", jobId)
                        .param("status", "CLOSED")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CLOSED"));

        mockMvc.perform(patch("/api/v1/admin/contact-messages/{messageId}/reply", messageId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ContactMessageReplyRequest(
                                ContactMessageStatus.RESOLVED, "We have updated your account settings."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESOLVED"));
    }
}
