package com.jobportal.service;

import com.jobportal.dto.request.JobSeekerProfileUpdateRequest;
import com.jobportal.dto.response.JobSeekerProfileResponse;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.JobSeekerProfileRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JobSeekerProfileServiceTest {

    @Mock
    private JobSeekerProfileRepository jobSeekerProfileRepository;

    @InjectMocks
    private JobSeekerProfileService jobSeekerProfileService;

    @Test
    void getAndUpdateMyProfile() {
        User user = new User();
        user.setId(1L);
        user.setEmail("seeker@example.com");
        user.setFullName("Old Name");

        JobSeekerProfile profile = new JobSeekerProfile();
        profile.setId(10L);
        profile.setUser(user);

        when(jobSeekerProfileRepository.findByUserId(1L)).thenReturn(Optional.of(profile));
        when(jobSeekerProfileRepository.findByUserId(99L)).thenReturn(Optional.empty());
        when(jobSeekerProfileRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        assertThat(jobSeekerProfileService.getMyProfile(1L).email()).isEqualTo("seeker@example.com");
        assertThatThrownBy(() -> jobSeekerProfileService.getMyProfile(99L))
                .isInstanceOf(ResourceNotFoundException.class);

        JobSeekerProfileUpdateRequest update = new JobSeekerProfileUpdateRequest(
                "New Name", "+1-555-1234", "Backend Engineer", "Bio", "NYC",
                "Java,Spring", 4, "B.S. CS", "Software Engineer", BigDecimal.valueOf(130000),
                "https://portfolio.test", null, null, false
        );

        JobSeekerProfileResponse updated = jobSeekerProfileService.updateMyProfile(1L, update);
        assertThat(updated.fullName()).isEqualTo("New Name");
        assertThat(updated.experienceYears()).isEqualTo(4);
        assertThat(updated.openToWork()).isFalse();
    }
}
