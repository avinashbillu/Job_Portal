package com.jobportal.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.jobportal.entity.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "job_seeker_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobSeekerProfile extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String resumeUrl;

    @Column(length = 1000)
    private String skills;

    private Integer experienceYears;

    private String currentLocation;

    private String preferredLocation;

    private Double expectedSalary;

    @Column(length = 2000)
    private String bio;

    private String linkedinUrl;

    private String githubUrl;

    private String portfolioUrl;

    @Builder.Default
    private Integer profileCompleteness = 0;

    // Calculate profile completeness
    public void calculateCompleteness() {
        int completeness = 0;
        if (resumeUrl != null && !resumeUrl.isEmpty())
            completeness += 25;
        if (skills != null && !skills.isEmpty())
            completeness += 25;
        if (experienceYears != null)
            completeness += 20;
        if (bio != null && !bio.isEmpty())
            completeness += 15;
        if (preferredLocation != null && !preferredLocation.isEmpty())
            completeness += 15;
        this.profileCompleteness = Math.min(completeness, 100);
    }
}