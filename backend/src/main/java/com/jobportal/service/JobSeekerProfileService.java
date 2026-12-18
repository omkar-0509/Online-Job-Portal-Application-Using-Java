package com.jobportal.service;

import com.jobportal.dto.request.JobSeekerProfileUpdateRequest;
import com.jobportal.dto.response.JobSeekerProfileResponse;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.JobSeekerProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobSeekerProfileService {

    private final JobSeekerProfileRepository jobSeekerProfileRepository;

    public JobSeekerProfileService(JobSeekerProfileRepository jobSeekerProfileRepository) {
        this.jobSeekerProfileRepository = jobSeekerProfileRepository;
    }

    @Transactional(readOnly = true)
    public JobSeekerProfileResponse getMyProfile(Long userId) {
        JobSeekerProfile profile = findProfileByUserId(userId);
        return JobSeekerProfileResponse.from(profile);
    }

    @Transactional
    public JobSeekerProfileResponse updateMyProfile(Long userId, JobSeekerProfileUpdateRequest request) {
        JobSeekerProfile profile = findProfileByUserId(userId);
        User user = profile.getUser();
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone() != null ? request.phone().trim() : null);

        profile.setHeadline(request.headline());
        profile.setBio(request.bio());
        profile.setLocation(request.location());
        profile.setSkills(request.skills());
        if (request.experienceYears() != null) {
            profile.setExperienceYears(request.experienceYears());
        }
        profile.setEducation(request.education());
        profile.setCurrentTitle(request.currentTitle());
        profile.setExpectedSalary(request.expectedSalary());
        profile.setPortfolioUrl(request.portfolioUrl());
        profile.setLinkedinUrl(request.linkedinUrl());
        profile.setGithubUrl(request.githubUrl());
        if (request.openToWork() != null) {
            profile.setOpenToWork(request.openToWork());
        }

        JobSeekerProfile saved = jobSeekerProfileRepository.save(profile);
        return JobSeekerProfileResponse.from(saved);
    }

    public JobSeekerProfile findProfileByUserId(Long userId) {
        return jobSeekerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job seeker profile not found"));
    }
}
