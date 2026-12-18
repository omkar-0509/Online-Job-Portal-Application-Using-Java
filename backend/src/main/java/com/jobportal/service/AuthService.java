package com.jobportal.service;

import com.jobportal.dto.request.ChangePasswordRequest;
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
import com.jobportal.exception.BadRequestException;
import com.jobportal.exception.DuplicateResourceException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.EmployerProfileRepository;
import com.jobportal.repository.JobSeekerProfileRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtService;
import com.jobportal.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final JobSeekerProfileRepository jobSeekerProfileRepository;
    private final EmployerProfileRepository employerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            JobSeekerProfileRepository jobSeekerProfileRepository,
            EmployerProfileRepository employerProfileRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.jobSeekerProfileRepository = jobSeekerProfileRepository;
        this.employerProfileRepository = employerProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse registerJobSeeker(JobSeekerRegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = createBaseUser(
                normalizedEmail,
                request.password(),
                request.fullName(),
                request.phone(),
                UserRole.JOB_SEEKER
        );
        User savedUser = userRepository.save(user);

        JobSeekerProfile profile = new JobSeekerProfile();
        profile.setUser(savedUser);
        profile.setHeadline(trimToNull(request.headline()));
        profile.setLocation(trimToNull(request.location()));
        jobSeekerProfileRepository.save(profile);

        return buildAuthResponse(new UserPrincipal(savedUser));
    }

    @Transactional
    public AuthResponse registerEmployer(EmployerRegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = createBaseUser(
                normalizedEmail,
                request.password(),
                request.fullName(),
                request.phone(),
                UserRole.EMPLOYER
        );
        User savedUser = userRepository.save(user);

        EmployerProfile profile = new EmployerProfile();
        profile.setUser(savedUser);
        profile.setCompanyName(request.companyName().trim());
        profile.setIndustry(trimToNull(request.industry()));
        profile.setLocation(trimToNull(request.location()));
        profile.setWebsite(trimToNull(request.website()));
        profile.setVerified(false);
        employerProfileRepository.save(profile);

        return buildAuthResponse(new UserPrincipal(savedUser));
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password())
        );
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return buildAuthResponse(principal);
    }

    @Transactional(readOnly = true)
    public UserSummaryResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserSummaryResponse.from(user);
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must differ from current password");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private User createBaseUser(String email, String rawPassword, String fullName, String phone, UserRole role) {
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setFullName(fullName.trim());
        user.setPhone(trimToNull(phone));
        user.setRole(role);
        user.setStatus(AccountStatus.ACTIVE);
        return user;
    }

    private AuthResponse buildAuthResponse(UserPrincipal principal) {
        String token = jwtService.generateToken(principal);
        return new AuthResponse(
                token,
                "Bearer",
                jwtService.getExpirationMs(),
                principal.getId(),
                principal.getUsername(),
                principal.getFullName(),
                principal.getRole()
        );
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
