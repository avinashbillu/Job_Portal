package com.jobportal.dto.seeker;

import com.jobportal.entity.ApplicationStatus;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponseDTO {
    private Long applicationId;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private String location;
    private ApplicationStatus status;
    private LocalDateTime appliedAt;
    private String resumeUrl;
    private String coverLetter;
}
