package com.jobportal.controller;

import com.jobportal.dto.request.JobApplicationRequest;
import com.jobportal.dto.response.JobApplicationResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.JobApplicationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/applications")
@PreAuthorize("hasRole('JOB_SEEKER')")
public class JobApplicationController {

    private final JobApplicationService jobApplicationService;

    public JobApplicationController(JobApplicationService jobApplicationService) {
        this.jobApplicationService = jobApplicationService;
    }

    @PostMapping
    public ResponseEntity<JobApplicationResponse> applyToJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody JobApplicationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(jobApplicationService.applyToJob(principal.getId(), request));
    }

    @GetMapping
    public ResponseEntity<PagedResponse<JobApplicationResponse>> getMyApplications(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 10, sort = "appliedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(jobApplicationService.getMyApplications(principal.getId(), pageable));
    }

    @PatchMapping("/{applicationId}/withdraw")
    public ResponseEntity<JobApplicationResponse> withdrawApplication(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long applicationId
    ) {
        return ResponseEntity.ok(jobApplicationService.withdrawApplication(principal.getId(), applicationId));
    }
}
