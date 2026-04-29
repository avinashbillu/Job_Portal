package com.jobportal.dto.seeker;

import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.JobType;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobSearchRequestDTO {
    private String keyword;

    // Backward compatibility for frontend "title" field
    public void setTitle(String title) {
        this.keyword = title;
    }

    private String location;
    private JobType jobType;
    private ExperienceLevel experienceLevel;
    private Double minSalary;
    private Double maxSalary;
    private String companyName;
    private Integer postedWithinDays;

    @Builder.Default
    private int page = 0;
    @Builder.Default
    private int size = 10;
    @Builder.Default
    private String sortBy = "createdAt";
    @Builder.Default
    private String direction = "DESC";
}
