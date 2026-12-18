package com.jobportal.controller;

import com.jobportal.dto.request.ContactMessageReplyRequest;
import com.jobportal.dto.request.EmployerVerificationRequest;
import com.jobportal.dto.request.UserStatusUpdateRequest;
import com.jobportal.dto.response.AdminDashboardResponse;
import com.jobportal.dto.response.ContactMessageResponse;
import com.jobportal.dto.response.EmployerProfileResponse;
import com.jobportal.dto.response.JobResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.dto.response.UserSummaryResponse;
import com.jobportal.entity.enums.ContactMessageStatus;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.UserRole;
import com.jobportal.service.AdminService;
import com.jobportal.service.ContactMessageService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final ContactMessageService contactMessageService;

    public AdminController(AdminService adminService, ContactMessageService contactMessageService) {
        this.adminService = adminService;
        this.contactMessageService = contactMessageService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboardSummary() {
        return ResponseEntity.ok(adminService.getDashboardSummary());
    }

    @GetMapping("/users")
    public ResponseEntity<PagedResponse<UserSummaryResponse>> getUsers(
            @RequestParam(required = false) UserRole role,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.getUsers(role, pageable));
    }

    @PatchMapping("/users/{userId}/status")
    public ResponseEntity<UserSummaryResponse> updateUserStatus(
            @PathVariable Long userId,
            @Valid @RequestBody UserStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(adminService.updateUserStatus(userId, request));
    }

    @GetMapping("/employers")
    public ResponseEntity<PagedResponse<EmployerProfileResponse>> getEmployers(
            @RequestParam(required = false) Boolean verified,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.getEmployers(verified, pageable));
    }

    @PatchMapping("/employers/{employerId}/verify")
    public ResponseEntity<EmployerProfileResponse> verifyEmployer(
            @PathVariable Long employerId,
            @Valid @RequestBody EmployerVerificationRequest request
    ) {
        return ResponseEntity.ok(adminService.verifyEmployer(employerId, request));
    }

    @GetMapping("/jobs")
    public ResponseEntity<PagedResponse<JobResponse>> getAllJobs(
            @RequestParam(required = false) JobStatus status,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.getAllJobs(status, pageable));
    }

    @PatchMapping("/jobs/{jobId}/status")
    public ResponseEntity<JobResponse> updateJobStatus(
            @PathVariable Long jobId,
            @RequestParam JobStatus status
    ) {
        return ResponseEntity.ok(adminService.updateJobStatus(jobId, status));
    }

    @GetMapping("/contact-messages")
    public ResponseEntity<PagedResponse<ContactMessageResponse>> listContactMessages(
            @RequestParam(required = false) ContactMessageStatus status,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(contactMessageService.listMessages(status, pageable));
    }

    @PatchMapping("/contact-messages/{messageId}/reply")
    public ResponseEntity<ContactMessageResponse> replyToContactMessage(
            @PathVariable Long messageId,
            @Valid @RequestBody ContactMessageReplyRequest request
    ) {
        return ResponseEntity.ok(contactMessageService.replyToMessage(messageId, request));
    }
}
