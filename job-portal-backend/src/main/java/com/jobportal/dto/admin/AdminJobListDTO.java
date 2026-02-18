package com.jobportal.dto.admin;

import com.jobportal.entity.JobStatus;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminJobListDTO {
    private Long id;
    private String title;
    private String companyName;
    private String location;
    private JobStatus status;
    private Boolean isDeleted;
    private long applicantCount;
    private LocalDateTime createdAt;
}
