package com.jobportal.service;

import com.jobportal.dto.request.EmployerRegisterRequest;
import com.jobportal.dto.request.JobSeekerRegisterRequest;
import com.jobportal.dto.request.LoginRequest;
import com.jobportal.dto.response.AuthResponse;
import com.jobportal.dto.response.UserSummaryResponse;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.AccountStatus;
import com.jobportal.entity.enums.UserRole;
import com.jobportal.exception.DuplicateResourceException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.EmployerProfileRepository;
import com.jobportal.repository.JobSeekerProfileRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtService;
import com.jobportal.security.UserPrincipal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private JobSeekerProfileRepository jobSeekerProfileRepository;
    @Mock
    private EmployerProfileRepository employerProfileRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    @Test
    void registerJobSeeker_createsUserAndProfileAndReturnsToken() {
        JobSeekerRegisterRequest request = new JobSeekerRegisterRequest(
                "Alex Rivera", "Alex@Example.com", "Pass1234", "+1-555-0101", "Java Developer", "Remote"
        );
        when(userRepository.existsByEmailIgnoreCase("alex@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Pass1234")).thenReturn("hashed-pw");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });
        when(jwtService.generateToken(any(UserPrincipal.class))).thenReturn("jwt-token");
        when(jwtService.getExpirationMs()).thenReturn(3600000L);

        AuthResponse response = authService.registerJobSeeker(request);

        assertThat(response.accessToken()).isEqualTo("jwt-token");
        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.userId()).isEqualTo(10L);
        assertThat(response.email()).isEqualTo("alex@example.com");
        assertThat(response.role()).isEqualTo(UserRole.JOB_SEEKER);
        verify(jobSeekerProfileRepository).save(any(JobSeekerProfile.class));
        verify(employerProfileRepository, never()).save(any());
    }

    @Test
    void registerEmployer_createsUserAndUnverifiedEmployerProfile() {
        EmployerRegisterRequest request = new EmployerRegisterRequest(
                "Elena Vance", "hiring@acme.com", "Pass1234", null, "Acme Corp", "Software", "NYC", "https://acme.test"
        );
        when(userRepository.existsByEmailIgnoreCase("hiring@acme.com")).thenReturn(false);
        when(passwordEncoder.encode("Pass1234")).thenReturn("hashed-pw");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(20L);
            return u;
        });
        when(jwtService.generateToken(any(UserPrincipal.class))).thenReturn("emp-token");
        when(jwtService.getExpirationMs()).thenReturn(3600000L);

        AuthResponse response = authService.registerEmployer(request);

        assertThat(response.accessToken()).isEqualTo("emp-token");
        assertThat(response.role()).isEqualTo(UserRole.EMPLOYER);
        verify(employerProfileRepository).save(any(EmployerProfile.class));
    }

    @Test
    void registerJobSeeker_duplicateEmailThrowsConflict() {
        JobSeekerRegisterRequest request = new JobSeekerRegisterRequest(
                "Alex", "dup@example.com", "Pass1234", null, null, null
        );
        when(userRepository.existsByEmailIgnoreCase("dup@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.registerJobSeeker(request))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("already exists");
        verify(userRepository, never()).save(any());
    }

    @Test
    void login_validCredentialsReturnsJwt() {
        User user = new User();
        user.setId(1L);
        user.setEmail("alex@example.com");
        user.setPasswordHash("hashed");
        user.setFullName("Alex");
        user.setRole(UserRole.JOB_SEEKER);
        user.setStatus(AccountStatus.ACTIVE);
        UserPrincipal principal = new UserPrincipal(user);

        Authentication auth = mock(Authentication.class);
        when(auth.getPrincipal()).thenReturn(principal);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(jwtService.generateToken(principal)).thenReturn("login-jwt");
        when(jwtService.getExpirationMs()).thenReturn(3600000L);

        AuthResponse response = authService.login(new LoginRequest("alex@example.com", "Pass1234"));

        assertThat(response.accessToken()).isEqualTo("login-jwt");
        assertThat(response.userId()).isEqualTo(1L);
    }

    @Test
    void login_invalidCredentialsThrowsBadCredentials() {
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("Bad credentials"));

        assertThatThrownBy(() -> authService.login(new LoginRequest("alex@example.com", "WrongPass1")))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void getCurrentUser_foundAndNotFound() {
        User user = new User();
        user.setId(5L);
        user.setEmail("me@example.com");
        user.setFullName("Me");
        user.setRole(UserRole.ADMIN);
        user.setStatus(AccountStatus.ACTIVE);

        when(userRepository.findById(5L)).thenReturn(Optional.of(user));
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        UserSummaryResponse summary = authService.getCurrentUser(5L);
        assertThat(summary.email()).isEqualTo("me@example.com");
        assertThat(summary.role()).isEqualTo(UserRole.ADMIN);

        assertThatThrownBy(() -> authService.getCurrentUser(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
