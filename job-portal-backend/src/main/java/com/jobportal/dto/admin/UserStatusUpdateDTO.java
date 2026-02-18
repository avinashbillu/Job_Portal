package com.jobportal.dto.admin;

import com.jobportal.entity.UserStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserStatusUpdateDTO {
    @NotNull(message = "Status is required")
    private UserStatus status;
}
