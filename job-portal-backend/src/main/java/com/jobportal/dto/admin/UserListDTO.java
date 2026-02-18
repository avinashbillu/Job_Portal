package com.jobportal.dto.admin;

import com.jobportal.entity.Role;
import com.jobportal.entity.UserStatus;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserListDTO {
    private Long id;
    private String fullName;
    private String email;
    private Role role;
    private UserStatus status;
    private Boolean isActive;
    private LocalDateTime createdAt;
}
