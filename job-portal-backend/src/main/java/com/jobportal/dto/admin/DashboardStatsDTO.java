package com.jobportal.dto.admin;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {
    private long totalUsers;
    private long totalEmployers;
    private long activeEmployers;
    private long totalJobSeekers;
    private long totalJobs;
    private long activeJobs;
    private long totalApplications;
    private long pendingApprovalUsers;
}
