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

    boolean existsByApplicantAndJob(User applicant, Job job);

    boolean existsByApplicantIdAndJobId(Long applicantId, Long jobId);

    boolean existsByApplicantIdAndJobIdAndStatusNot(Long applicantId, Long jobId, ApplicationStatus status);

    List<JobApplication> findByJob(Job job);

    Page<JobApplication> findByJob(Job job, Pageable pageable);

    Page<JobApplication> findByJobAndStatusNot(Job job, ApplicationStatus status, Pageable pageable);

    // Employer-specific: find applications for jobs belonging to a company
    List<JobApplication> findByJobCompanyId(Long companyId);

    Page<JobApplication> findByJobCompanyOwnerId(Long ownerId, Pageable pageable);

    // Count queries for dashboards
    long countByApplicant(User applicant);

    long countByApplicantAndStatus(User applicant, ApplicationStatus status);

    long countByJobCompanyId(Long companyId);

    long countByJobCompanyIdAndStatusNot(Long companyId, ApplicationStatus status);

    long countByJobCompanyIdAndStatus(Long companyId, ApplicationStatus status);

    // Dashboard: recent applications with pagination
    Page<JobApplication> findByApplicantOrderByAppliedAtDesc(User applicant, Pageable pageable);
}
