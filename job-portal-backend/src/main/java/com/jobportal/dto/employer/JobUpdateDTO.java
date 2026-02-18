package com.jobportal.dto.employer;

import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.JobStatus;
import com.jobportal.entity.JobType;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JobUpdateDTO {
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
}
