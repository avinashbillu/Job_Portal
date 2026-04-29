package com.jobportal.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.jobportal.entity.base.BaseEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "companies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Company extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Company name is required")
    private String name;

    @NotBlank(message = "Description is required")
    @Size(min = 20, message = "Description must be at least 20 characters")
    @Column(length = 2000)
    private String description;

    @NotBlank(message = "Location is required")
    private String location;

    private String website;

    private String industry;

    private String size; // 1-10, 11-50, 51-200, 201-500, 500+

    // New fields for About Tab
    private java.time.LocalDate establishedDate;

    private String companySize; // e.g. "10,001+ employees"

    private String headquarters;

    private String logoUrl;

    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @JsonIgnore
    @OneToMany(mappedBy = "company", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Job> jobs = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private CompanyStatus status = CompanyStatus.ACTIVE;
}