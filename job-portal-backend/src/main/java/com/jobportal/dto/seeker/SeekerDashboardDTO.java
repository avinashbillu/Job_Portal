package com.jobportal.dto.seeker;

import lombok.*;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeekerDashboardDTO {
    private int profileCompleteness;
    private long totalApplications;
    private long shortlistedCount;
    private long savedJobsCount;
    private List<ApplicationResponseDTO> recentApplications;
}
