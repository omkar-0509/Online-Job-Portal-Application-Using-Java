package com.jobportal.controller;

import com.jobportal.dto.request.ContactMessageRequest;
import com.jobportal.dto.response.ContactMessageResponse;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.ContactMessageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/contact")
public class ContactMessageController {

    private final ContactMessageService contactMessageService;

    public ContactMessageController(ContactMessageService contactMessageService) {
        this.contactMessageService = contactMessageService;
    }

    @PostMapping
    public ResponseEntity<ContactMessageResponse> submitMessage(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ContactMessageRequest request
    ) {
        Long userId = principal != null ? principal.getId() : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(contactMessageService.submitMessage(userId, request));
    }
}
