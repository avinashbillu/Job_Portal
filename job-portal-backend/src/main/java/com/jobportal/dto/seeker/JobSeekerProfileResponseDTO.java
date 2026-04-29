package com.jobportal.dto.seeker;

import lombok.*;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobSeekerProfileResponseDTO {
    private Long id;
    private String fullName;
    private String email;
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

    private List<ExperienceDTO> experiences;
    private List<EducationDTO> education;
    private List<SkillDTO> skills;

    private Integer profileCompleteness;
}
