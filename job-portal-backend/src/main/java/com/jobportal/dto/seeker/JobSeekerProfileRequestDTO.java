package com.jobportal.dto.seeker;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobSeekerProfileRequestDTO {
    private String fullName;
    private String headline;
    private String summary;
    private String location;
    private String profileImageUrl;
    private String linkedInUrl;
    private String portfolioUrl;
    private String phoneNumber;
    private Integer yearsOfExperience;
    private String currentCompany;
    private String currentRole;
}
