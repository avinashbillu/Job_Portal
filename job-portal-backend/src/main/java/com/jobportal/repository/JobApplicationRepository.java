package com.jobportal.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.jobportal.entity.ApplicationStatus;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobApplication;
import com.jobportal.entity.User;

import java.util.List;
import java.util.Optional;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByApplicant(User applicant);

    Page<JobApplication> findByApplicant(User applicant, Pageable pageable);

    Optional<JobApplication> findByApplicantAndJob(User applicant, Job job);

    List<JobApplication> findByJob(Job job);

    Page<JobApplication> findByJob(Job job, Pageable pageable);

    // Employer-specific: find applications for jobs belonging to a company
    List<JobApplication> findByJobCompanyId(Long companyId);

    Page<JobApplication> findByJobCompanyOwnerId(Long ownerId, Pageable pageable);

    // Count queries for dashboards
    long countByApplicant(User applicant);

    long countByApplicantAndStatus(User applicant, ApplicationStatus status);

    long countByJobCompanyId(Long companyId);

    long countByJobCompanyIdAndStatus(Long companyId, ApplicationStatus status);
}
