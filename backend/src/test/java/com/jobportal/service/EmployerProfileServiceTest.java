package com.jobportal.service;

import com.jobportal.dto.request.EmployerProfileUpdateRequest;
import com.jobportal.dto.response.EmployerProfileResponse;
import com.jobportal.dto.response.PagedResponse;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.EmployerProfileRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmployerProfileServiceTest {

    @Mock
    private EmployerProfileRepository employerProfileRepository;

    @InjectMocks
    private EmployerProfileService employerProfileService;

    @Test
    void getUpdateAndListEmployers() {
        User user = new User();
        user.setId(2L);
        user.setEmail("hr@acme.com");
        user.setFullName("HR Lead");

        EmployerProfile profile = new EmployerProfile();
        profile.setId(20L);
        profile.setUser(user);
        profile.setCompanyName("Acme");
        profile.setVerified(true);

        when(employerProfileRepository.findByUserId(2L)).thenReturn(Optional.of(profile));
        when(employerProfileRepository.findById(20L)).thenReturn(Optional.of(profile));
        when(employerProfileRepository.findById(99L)).thenReturn(Optional.empty());
        when(employerProfileRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(employerProfileRepository.findByVerified(true, PageRequest.of(0, 10)))
                .thenReturn(new PageImpl<>(List.of(profile)));

        EmployerProfileResponse updated = employerProfileService.updateMyProfile(2L,
                new EmployerProfileUpdateRequest(
                        "Elena Vance", "+1-555-9999", "Acme Tech Inc", "Cloud",
                        "51-200", "https://acme.test", "Austin", "Great company", null, 2019
                )
        );
        assertThat(updated.companyName()).isEqualTo("Acme Tech Inc");
        assertThat(updated.foundedYear()).isEqualTo(2019);

        assertThat(employerProfileService.getPublicProfile(20L).id()).isEqualTo(20L);
        assertThatThrownBy(() -> employerProfileService.getPublicProfile(99L))
                .isInstanceOf(ResourceNotFoundException.class);

        PagedResponse<EmployerProfileResponse> verified = employerProfileService.listVerifiedEmployers(PageRequest.of(0, 10));
        assertThat(verified.totalElements()).isEqualTo(1);
    }
}
