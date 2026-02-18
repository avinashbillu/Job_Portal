package com.jobportal.dto.seeker;

import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.JobType;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JobSearchDTO {
    private String title;
    private String location;
    private String skills;
    private Double minSalary;
    private Double maxSalary;
    private JobType jobType;
    private ExperienceLevel experienceLevel;
}
