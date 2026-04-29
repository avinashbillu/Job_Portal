package com.jobportal.dto.seeker;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.JobStatus;
import com.jobportal.entity.JobType;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobSearchResponseDTO {
    private Long id;
    private String title;
    private String description;
    private String location;
    private String skills;
    private Double minSalary;
    private Double maxSalary;
    private JobType jobType;
    private JobStatus jobStatus;
    private ExperienceLevel experienceLevel;
    private String companyName;
    private String companyLogoUrl;
    private LocalDateTime createdAt;

    @JsonProperty("isApplied")
    private boolean applied;

    @JsonProperty("isSaved")
    private boolean saved;
}
