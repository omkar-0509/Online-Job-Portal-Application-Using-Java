package com.jobportal.service;

import com.jobportal.dto.request.EmployerProfileUpdateRequest;
import com.jobportal.dto.response.EmployerProfileResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.EmployerProfileRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmployerProfileService {

    private final EmployerProfileRepository employerProfileRepository;

    public EmployerProfileService(EmployerProfileRepository employerProfileRepository) {
        this.employerProfileRepository = employerProfileRepository;
    }

    @Transactional(readOnly = true)
    public EmployerProfileResponse getMyProfile(Long userId) {
        return EmployerProfileResponse.from(findProfileByUserId(userId));
    }

    @Transactional
    public EmployerProfileResponse updateMyProfile(Long userId, EmployerProfileUpdateRequest request) {
        EmployerProfile profile = findProfileByUserId(userId);
        User user = profile.getUser();
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone() != null ? request.phone().trim() : null);

        profile.setCompanyName(request.companyName().trim());
        profile.setIndustry(request.industry());
        profile.setCompanySize(request.companySize());
        profile.setWebsite(request.website());
        profile.setLocation(request.location());
        profile.setDescription(request.description());
        profile.setLogoUrl(request.logoUrl());
        profile.setFoundedYear(request.foundedYear());

        EmployerProfile saved = employerProfileRepository.save(profile);
        return EmployerProfileResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public EmployerProfileResponse getPublicProfile(Long employerId) {
        EmployerProfile profile = employerProfileRepository.findById(employerId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found"));
        return EmployerProfileResponse.from(profile);
    }

    @Transactional(readOnly = true)
    public PagedResponse<EmployerProfileResponse> listVerifiedEmployers(Pageable pageable) {
        Page<EmployerProfileResponse> page = employerProfileRepository.findByVerified(true, pageable)
                .map(EmployerProfileResponse::from);
        return PagedResponse.from(page);
    }

    public EmployerProfile findProfileByUserId(Long userId) {
        return employerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found"));
    }
}
