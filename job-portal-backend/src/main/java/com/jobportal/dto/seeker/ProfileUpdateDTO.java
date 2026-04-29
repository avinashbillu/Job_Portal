package com.jobportal.dto.seeker;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProfileUpdateDTO {
    private String resumeUrl;
    private String skills;
    private Integer experienceYears;
    private String currentLocation;
    private String preferredLocation;
    private Double expectedSalary;
    private String bio;
    private String linkedinUrl;
    private String githubUrl;
    private String portfolioUrl;
    private String headline;
}
