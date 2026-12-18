package com.jobportal.controller;

import com.jobportal.dto.response.PagedResponse;
import com.jobportal.dto.response.SavedJobResponse;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.SavedJobService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/saved-jobs")
@PreAuthorize("hasRole('JOB_SEEKER')")
public class SavedJobController {

    private final SavedJobService savedJobService;

    public SavedJobController(SavedJobService savedJobService) {
        this.savedJobService = savedJobService;
    }

    @PostMapping("/{jobId}")
    public ResponseEntity<SavedJobResponse> saveJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long jobId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(savedJobService.saveJob(principal.getId(), jobId));
    }

    @GetMapping
    public ResponseEntity<PagedResponse<SavedJobResponse>> getMySavedJobs(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(savedJobService.getMySavedJobs(principal.getId(), pageable));
    }

    @DeleteMapping("/{jobId}")
    public ResponseEntity<Void> unsaveJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long jobId
    ) {
        savedJobService.unsaveJob(principal.getId(), jobId);
        return ResponseEntity.noContent().build();
    }
}
