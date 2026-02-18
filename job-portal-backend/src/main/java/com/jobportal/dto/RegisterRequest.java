package com.jobportal.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    @jakarta.validation.constraints.NotBlank(message = "Full name is required")
    private String fullName;

    @jakarta.validation.constraints.NotBlank(message = "Email is required")
    @jakarta.validation.constraints.Email(message = "Invalid email format")
    private String email;

    @jakarta.validation.constraints.NotBlank(message = "Password is required")
    @jakarta.validation.constraints.Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @jakarta.validation.constraints.NotBlank(message = "Role is required")
    private String role; // ADMIN, EMPLOYER, JOB_SEEKER
}
