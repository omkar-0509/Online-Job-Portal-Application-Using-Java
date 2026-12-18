package com.jobportal.security;

import com.jobportal.config.JwtProperties;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.AccountStatus;
import com.jobportal.entity.enums.UserRole;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String TEST_SECRET =
            "VGhpc0lzQVRlc3RPbmx5U2VjcmV0S2V5Rm9yT25saW5lSm9iUG9ydGFsMjAyNk1pbjMyQnl0ZXM=";

    @Test
    void generateAndValidateToken() {
        JwtService jwtService = new JwtService(new JwtProperties(TEST_SECRET, 3600000L));
        User user = createUser(AccountStatus.ACTIVE);
        UserPrincipal principal = new UserPrincipal(user);

        String token = jwtService.generateToken(principal);

        assertThat(jwtService.extractUsername(token)).isEqualTo("alex@example.com");
        assertThat(jwtService.isTokenValid(token, principal)).isTrue();
    }

    @Test
    void invalidOrTamperedOrSuspendedUserTokenRejected() {
        JwtService jwtService = new JwtService(new JwtProperties(TEST_SECRET, 3600000L));
        UserPrincipal active = new UserPrincipal(createUser(AccountStatus.ACTIVE));
        UserPrincipal suspended = new UserPrincipal(createUser(AccountStatus.SUSPENDED));

        String token = jwtService.generateToken(active);
        assertThat(jwtService.isTokenValid(token, suspended)).isFalse();

        String tampered = token.substring(0, token.length() - 2) + "xx";
        assertThatThrownBy(() -> jwtService.extractUsername(tampered))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void missingOrWeakSecretThrowsIllegalState() {
        assertThatThrownBy(() -> new JwtService(new JwtProperties("", 3600000L)))
                .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> new JwtService(new JwtProperties("short-secret", 3600000L)))
                .isInstanceOf(IllegalStateException.class);
    }

    private User createUser(AccountStatus status) {
        User user = new User();
        user.setId(42L);
        user.setEmail("alex@example.com");
        user.setPasswordHash("hashed");
        user.setFullName("Alex");
        user.setRole(UserRole.JOB_SEEKER);
        user.setStatus(status);
        return user;
    }
}
