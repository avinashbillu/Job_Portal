package com.jobportal.dto.common;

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
public class JobResponseDTO {
    private Long id;
    private String title;
    private String description;
    private String location;
    private String skills;
    private Double minSalary;
    private Double maxSalary;
    private JobType jobType;
    private JobStatus status;
    private LocalDateTime applicationDeadline;
    private Integer openings;
    private ExperienceLevel experienceLevel;
    private Long companyId;
    private String companyName;
    private Integer viewCount;
    private LocalDateTime createdAt;

    @JsonProperty("isApplied")
    private boolean applied;

    @JsonProperty("isSaved")
    private boolean saved;
}
