package com.jobportal.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "jobs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // =============================
    // BASIC JOB DETAILS
    // =============================
    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String location;

    private String skills;

    // =============================
    // ENTERPRISE SALARY STRUCTURE
    // =============================
    private Double minSalary;
    private Double maxSalary;

    // =============================
    // ENUM BASED FIELDS
    // =============================
    @Enumerated(EnumType.STRING)
    private JobType jobType;

    @Enumerated(EnumType.STRING)
    private JobStatus jobStatus;

    @Enumerated(EnumType.STRING)
    private ExperienceLevel experienceLevel;

    // =============================
    // ENTERPRISE FEATURES
    // =============================
    private Integer openings;

    private LocalDateTime applicationDeadline;

    @Builder.Default
    private Integer viewCount = 0;

    @Builder.Default
    private Boolean isDeleted = false;

    // =============================
    // TIMESTAMPS
    // =============================
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // =============================
    // RELATIONSHIP WITH COMPANY
    // =============================
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    // =============================
    // RELATIONSHIP WITH APPLICATION
    // =============================
    @OneToMany(mappedBy = "job", cascade = CascadeType.ALL)
    private List<JobApplication> applications;
}
