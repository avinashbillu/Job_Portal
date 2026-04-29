package com.jobportal.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.jobportal.entity.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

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

    private String headline;

    private String profileImageUrl;

    private String phoneNumber;

    private String currentCompany;

    private String currentRole;

    @OneToMany(mappedBy = "jobSeekerProfile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Experience> experiences = new ArrayList<>();

    @OneToMany(mappedBy = "jobSeekerProfile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Education> education = new ArrayList<>();

    @OneToMany(mappedBy = "jobSeekerProfile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Skill> skillsList = new ArrayList<>();

    @Builder.Default
    private Integer profileCompleteness = 0;

    // Calculate profile completeness
    public void calculateCompleteness() {
        int completeness = 0;
        if (resumeUrl != null && !resumeUrl.isEmpty())
            completeness += 10;
        if (skills != null && !skills.isEmpty())
            completeness += 10;
        if (experienceYears != null)
            completeness += 10;
        if (bio != null && !bio.isEmpty())
            completeness += 10;
        if (preferredLocation != null && !preferredLocation.isEmpty())
            completeness += 10;

        if (headline != null && !headline.isEmpty())
            completeness += 10;
        if (profileImageUrl != null && !profileImageUrl.isEmpty())
            completeness += 10;
        if (phoneNumber != null && !phoneNumber.isEmpty())
            completeness += 10;

        if (!experiences.isEmpty())
            completeness += 10;
        if (!education.isEmpty())
            completeness += 10;

        this.profileCompleteness = Math.min(completeness, 100);
    }
}