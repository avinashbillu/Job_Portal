package com.jobportal.dto.employer;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployerDashboardDTO {
    private long totalJobsPosted;
    private long activeJobs;
    private long totalApplicants;
    private long shortlistedCandidates;
    private long hiredCandidates;
    private String companyName;
}
