package com.jobportal.controller;

import com.jobportal.dto.request.ApplicationStatusUpdateRequest;
import com.jobportal.dto.request.JobRequest;
import com.jobportal.dto.response.JobApplicationResponse;
import com.jobportal.dto.response.JobResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.entity.enums.ApplicationStatus;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.JobApplicationService;
import com.jobportal.service.JobService;
import com.jobportal.service.ResumeService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/employer")
@PreAuthorize("hasRole('EMPLOYER')")
public class EmployerJobController {

    private final JobService jobService;
    private final JobApplicationService jobApplicationService;
    private final ResumeService resumeService;

    public EmployerJobController(
            JobService jobService,
            JobApplicationService jobApplicationService,
            ResumeService resumeService
    ) {
        this.jobService = jobService;
        this.jobApplicationService = jobApplicationService;
        this.resumeService = resumeService;
    }

    @PostMapping("/jobs")
    public ResponseEntity<JobResponse> createJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody JobRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createJob(principal.getId(), request));
    }

    @GetMapping("/jobs")
    public ResponseEntity<PagedResponse<JobResponse>> getMyJobs(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(jobService.getEmployerJobs(principal.getId(), pageable));
    }

    @GetMapping("/jobs/{jobId}")
    public ResponseEntity<JobResponse> getMyJobById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long jobId
    ) {
        return ResponseEntity.ok(JobResponse.from(jobService.findOwnedJob(principal.getId(), jobId)));
    }

    @PutMapping("/jobs/{jobId}")
    public ResponseEntity<JobResponse> updateJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long jobId,
            @Valid @RequestBody JobRequest request
    ) {
        return ResponseEntity.ok(jobService.updateJob(principal.getId(), jobId, request));
    }

    @DeleteMapping("/jobs/{jobId}")
    public ResponseEntity<Void> deleteJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long jobId
    ) {
        jobService.deleteJob(principal.getId(), jobId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/jobs/{jobId}/applications")
    public ResponseEntity<PagedResponse<JobApplicationResponse>> getApplicationsForJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long jobId,
            @RequestParam(required = false) ApplicationStatus status,
            @PageableDefault(size = 10, sort = "appliedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(jobApplicationService.getApplicationsForJob(principal.getId(), jobId, status, pageable));
    }

    @PatchMapping("/applications/{applicationId}/status")
    public ResponseEntity<JobApplicationResponse> updateApplicationStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long applicationId,
            @Valid @RequestBody ApplicationStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(jobApplicationService.updateApplicationStatus(principal.getId(), applicationId, request));
    }

    @GetMapping("/applications/{applicationId}/resume/download")
    public ResponseEntity<Resource> downloadApplicantResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long applicationId
    ) {
        ResumeService.DownloadedResume downloaded = resumeService.downloadApplicantResume(principal.getId(), applicationId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(downloaded.contentType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(downloaded.fileName()).build().toString()
                )
                .body(downloaded.resource());
    }
}
