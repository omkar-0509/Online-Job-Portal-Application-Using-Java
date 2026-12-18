package com.jobportal.controller;

import com.jobportal.dto.request.JobSeekerProfileUpdateRequest;
import com.jobportal.dto.response.JobSeekerProfileResponse;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.JobSeekerProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/job-seeker/profile")
@PreAuthorize("hasRole('JOB_SEEKER')")
public class JobSeekerProfileController {

    private final JobSeekerProfileService jobSeekerProfileService;

    public JobSeekerProfileController(JobSeekerProfileService jobSeekerProfileService) {
        this.jobSeekerProfileService = jobSeekerProfileService;
    }

    @GetMapping
    public ResponseEntity<JobSeekerProfileResponse> getMyProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(jobSeekerProfileService.getMyProfile(principal.getId()));
    }

    @PutMapping
    public ResponseEntity<JobSeekerProfileResponse> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody JobSeekerProfileUpdateRequest request
    ) {
        return ResponseEntity.ok(jobSeekerProfileService.updateMyProfile(principal.getId(), request));
    }
}
