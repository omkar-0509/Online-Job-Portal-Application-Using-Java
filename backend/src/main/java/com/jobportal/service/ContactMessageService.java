package com.jobportal.service;

import com.jobportal.dto.request.ContactMessageReplyRequest;
import com.jobportal.dto.request.ContactMessageRequest;
import com.jobportal.dto.response.ContactMessageResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.entity.ContactMessage;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.ContactMessageStatus;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.ContactMessageRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactMessageService {

    private final ContactMessageRepository contactMessageRepository;
    private final UserRepository userRepository;

    public ContactMessageService(
            ContactMessageRepository contactMessageRepository,
            UserRepository userRepository
    ) {
        this.contactMessageRepository = contactMessageRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ContactMessageResponse submitMessage(Long authenticatedUserId, ContactMessageRequest request) {
        ContactMessage message = new ContactMessage();
        if (authenticatedUserId != null) {
            User user = userRepository.findById(authenticatedUserId).orElse(null);
            message.setUser(user);
        }
        message.setName(request.name().trim());
        message.setEmail(request.email().trim().toLowerCase());
        message.setSubject(request.subject().trim());
        message.setMessage(request.message().trim());
        message.setStatus(ContactMessageStatus.NEW);

        return ContactMessageResponse.from(contactMessageRepository.save(message));
    }

    @Transactional(readOnly = true)
    public PagedResponse<ContactMessageResponse> listMessages(ContactMessageStatus status, Pageable pageable) {
        Page<ContactMessage> page = (status != null)
                ? contactMessageRepository.findByStatus(status, pageable)
                : contactMessageRepository.findAll(pageable);
        return PagedResponse.from(page.map(ContactMessageResponse::from));
    }

    @Transactional
    public ContactMessageResponse replyToMessage(Long messageId, ContactMessageReplyRequest request) {
        ContactMessage message = contactMessageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Contact message not found"));

        message.setStatus(request.status());
        message.setAdminReply(request.adminReply());
        return ContactMessageResponse.from(contactMessageRepository.save(message));
    }
}
