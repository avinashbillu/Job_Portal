package com.jobportal.service;

import com.jobportal.dto.AuthRequest;
import com.jobportal.dto.AuthResponse;
import com.jobportal.dto.RegisterRequest;
import com.jobportal.entity.PasswordResetToken;
import com.jobportal.entity.Role;
import com.jobportal.entity.User;
import com.jobportal.entity.UserStatus;
import com.jobportal.exception.BusinessException;
import com.jobportal.repository.PasswordResetRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtUtil;

import lombok.RequiredArgsConstructor;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

        private static final Logger log = LoggerFactory.getLogger(AuthService.class);

        private final UserRepository repository;
        private final PasswordEncoder encoder;
        private final JwtUtil jwtUtil;
        private final AuthenticationManager authenticationManager;
        private final RefreshTokenService refreshTokenService;
        private final PasswordResetRepository passwordResetRepository;

        // =========================
        // REGISTER
        // =========================
        @Transactional
        public AuthResponse register(RegisterRequest request) {

                if (repository.findByEmail(request.getEmail()).isPresent()) {
                        throw new com.jobportal.exception.DuplicateResourceException("Email already registered");
                }

                User user = User.builder()
                                .fullName(request.getFullName())
                                .email(request.getEmail())
                                .password(encoder.encode(request.getPassword()))
                                .role(Role.valueOf(request.getRole()))
                                .isActive(true)
                                .status(UserStatus.ACTIVE)
                                .build();

                user = repository.save(user);

                String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
                String refreshToken = refreshTokenService.createRefreshToken(user);

                return AuthResponse.builder()
                                .token(token)
                                .refreshToken(refreshToken)
                                .role(user.getRole().name())
                                .userId(user.getId())
                                .fullName(user.getFullName())
                                .build();
        }

        // =========================
        // LOGIN
        // =========================
        @Transactional
        public AuthResponse login(AuthRequest request) {

                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                request.getEmail(),
                                                request.getPassword()));

                User user = repository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new BusinessException("User not found"));

                if (user.getStatus() == UserStatus.SUSPENDED ||
                                user.getStatus() == UserStatus.BANNED) {
                        throw new BusinessException("Your account has been suspended. Contact admin.");
                }

                String token = jwtUtil.generateToken(
                                user.getEmail(),
                                user.getRole().name());
                String refreshToken = refreshTokenService.createRefreshToken(user);

                return AuthResponse.builder()
                                .token(token)
                                .refreshToken(refreshToken)
                                .role(user.getRole().name())
                                .userId(user.getId())
                                .fullName(user.getFullName())
                                .build();
        }

        // =========================
        // FORGOT PASSWORD
        // =========================
        @Transactional
        public void forgotPassword(String email) {
                User user = repository.findByEmail(email).orElse(null);

                // Always return success to prevent email enumeration
                if (user == null) {
                        log.warn("Password reset requested for non-existent email: {}", email);
                        return;
                }

                String token = UUID.randomUUID().toString();
                PasswordResetToken resetToken = PasswordResetToken.builder()
                                .token(token)
                                .user(user)
                                .expiryDate(Instant.now().plusSeconds(3600)) // 1 hour expiry
                                .build();

                passwordResetRepository.save(resetToken);

                // TODO: Send email with reset link
                // For now, log to console
                log.info("=== PASSWORD RESET TOKEN ===");
                log.info("User: {}", email);
                log.info("Token: {}", token);
                log.info("Reset URL: http://localhost:5173/reset-password?token={}", token);
                log.info("Expires in: 1 hour");
                log.info("============================");
        }

        // =========================
        // RESET PASSWORD
        // =========================
        @Transactional
        public void resetPassword(String token, String newPassword) {
                PasswordResetToken resetToken = passwordResetRepository.findByToken(token)
                                .orElseThrow(() -> new BusinessException("Invalid or expired reset token."));

                if (resetToken.getUsed()) {
                        throw new BusinessException("This reset token has already been used.");
                }

                if (resetToken.getExpiryDate().isBefore(Instant.now())) {
                        throw new BusinessException("Reset token has expired. Please request a new one.");
                }

                User user = resetToken.getUser();
                user.setPassword(encoder.encode(newPassword));
                repository.save(user);

                resetToken.setUsed(true);
                passwordResetRepository.save(resetToken);

                log.info("Password reset successful for user: {}", user.getEmail());
        }
}
