package com.jobportal.dto.employer;

import com.jobportal.entity.ApplicationStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationStatusUpdateDTO {
    @NotNull(message = "Status is required")
    private ApplicationStatus status;
}
