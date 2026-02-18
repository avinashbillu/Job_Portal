package com.jobportal.service;

import com.jobportal.dto.AuthRequest;
import com.jobportal.dto.AuthResponse;
import com.jobportal.dto.RegisterRequest;
import com.jobportal.entity.Role;
import com.jobportal.entity.User;
import com.jobportal.entity.UserStatus;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtUtil;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

        private final UserRepository repository;
        private final PasswordEncoder encoder;
        private final JwtUtil jwtUtil;
        private final AuthenticationManager authenticationManager;

        // =========================
        // REGISTER
        // =========================
        // =========================
        // REGISTER
        // =========================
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

                return AuthResponse.builder()
                                .token(token)
                                .role(user.getRole().name())
                                .userId(user.getId())
                                .fullName(user.getFullName())
                                .build();
        }

        // =========================
        // LOGIN (Enterprise Correct)
        // =========================
        public AuthResponse login(AuthRequest request) {

                // 🔐 Authenticate using Spring Security
                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                request.getEmail(),
                                                request.getPassword()));

                // Fetch user after successful authentication
                User user = repository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new RuntimeException("User not found"));

                // Optional: Additional business validation
                if (user.getStatus() == UserStatus.SUSPENDED ||
                                user.getStatus() == UserStatus.BANNED) {
                        throw new RuntimeException("Your account has been suspended. Contact admin.");
                }

                // Generate JWT
                String token = jwtUtil.generateToken(
                                user.getEmail(),
                                user.getRole().name());

                return AuthResponse.builder()
                                .token(token)
                                .role(user.getRole().name())
                                .userId(user.getId())
                                .fullName(user.getFullName())
                                .build();
        }
}
