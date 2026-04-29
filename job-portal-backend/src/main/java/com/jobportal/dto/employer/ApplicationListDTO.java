package com.jobportal.dto.employer;

import com.jobportal.dto.seeker.JobSeekerProfileResponseDTO;
import com.jobportal.entity.ApplicationStatus;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationListDTO {
    private Long id;
    private Long jobId;
    private String jobTitle;
    private String applicantName;
    private String applicantEmail;
    private String resumeUrl;
    private String coverLetter;
    private ApplicationStatus status;
    private LocalDateTime appliedAt;
    private JobSeekerProfileResponseDTO applicantProfile;
}
