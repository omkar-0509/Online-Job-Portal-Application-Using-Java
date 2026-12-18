package com.jobportal.controller;

import com.jobportal.dto.response.ResumeResponse;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.ResumeService;
import org.springframework.core.io.Resource;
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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/resumes")
@PreAuthorize("hasRole('JOB_SEEKER')")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeResponse> uploadResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "primary", defaultValue = "false") boolean primary
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(resumeService.uploadResume(principal.getId(), title, file, primary));
    }

    @GetMapping
    public ResponseEntity<List<ResumeResponse>> getMyResumes(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(resumeService.getMyResumes(principal.getId()));
    }

    @PatchMapping("/{resumeId}/primary")
    public ResponseEntity<ResumeResponse> setPrimaryResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long resumeId
    ) {
        return ResponseEntity.ok(resumeService.setPrimaryResume(principal.getId(), resumeId));
    }

    @GetMapping("/{resumeId}/download")
    public ResponseEntity<Resource> downloadResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long resumeId
    ) {
        ResumeService.DownloadedResume downloaded = resumeService.downloadMyResume(principal.getId(), resumeId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(downloaded.contentType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(downloaded.fileName()).build().toString()
                )
                .body(downloaded.resource());
    }

    @DeleteMapping("/{resumeId}")
    public ResponseEntity<Void> deleteResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long resumeId
    ) {
        resumeService.deleteResume(principal.getId(), resumeId);
        return ResponseEntity.noContent().build();
    }
}
