package com.jobportal.controller;

import com.jobportal.dto.request.EmployerProfileUpdateRequest;
import com.jobportal.dto.response.EmployerProfileResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.EmployerProfileService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class EmployerProfileController {

    private final EmployerProfileService employerProfileService;

    public EmployerProfileController(EmployerProfileService employerProfileService) {
        this.employerProfileService = employerProfileService;
    }

    @GetMapping("/employer/profile")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<EmployerProfileResponse> getMyProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(employerProfileService.getMyProfile(principal.getId()));
    }

    @PutMapping("/employer/profile")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<EmployerProfileResponse> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody EmployerProfileUpdateRequest request
    ) {
        return ResponseEntity.ok(employerProfileService.updateMyProfile(principal.getId(), request));
    }

    @GetMapping("/employers")
    public ResponseEntity<PagedResponse<EmployerProfileResponse>> listVerifiedEmployers(
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(employerProfileService.listVerifiedEmployers(pageable));
    }

    @GetMapping("/employers/{employerId}")
    public ResponseEntity<EmployerProfileResponse> getPublicProfile(@PathVariable Long employerId) {
        return ResponseEntity.ok(employerProfileService.getPublicProfile(employerId));
    }
}
