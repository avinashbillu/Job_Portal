package com.jobportal.dto.employer;

import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.JobType;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JobCreateDTO {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Location is required")
    private String location;

    @NotBlank(message = "Skills are required")
    private String skills;

    @Positive(message = "Minimum salary must be positive")
    private Double minSalary;

    private Double maxSalary;

    @NotNull(message = "Job type is required")
    private JobType jobType;

    private LocalDateTime applicationDeadline;
    private Integer openings;
    private ExperienceLevel experienceLevel;
}
