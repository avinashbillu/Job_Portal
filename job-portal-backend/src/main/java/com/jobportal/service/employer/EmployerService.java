package com.jobportal.service.employer;

import com.jobportal.dto.common.JobResponseDTO;
import com.jobportal.dto.employer.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface EmployerService {

    CompanyResponseDTO createCompany(CompanyCreateDTO dto, String ownerEmail);

    CompanyResponseDTO updateCompany(CompanyRequestDTO dto, String ownerEmail);

    CompanyResponseDTO getCompanyProfile(String ownerEmail);

    // ========================
    // POSTS MANAGEMENT
    // ========================
    CompanyPostDTO createPost(CompanyPostDTO dto, String ownerEmail);

    Page<CompanyPostDTO> getCompanyPosts(String ownerEmail, Pageable pageable);

    // ========================
    // COMPANY JOBS
    // ========================
    Page<JobResponseDTO> getCompanyJobs(String ownerEmail, Pageable pageable);

    // ========================
    // JOB MANAGEMENT
    // ========================
    EmployerDashboardDTO getDashboard(String email);

    JobResponseDTO postJob(JobCreateDTO dto, String ownerEmail);

    JobResponseDTO updateJob(Long jobId, JobUpdateDTO dto, String ownerEmail);

    void deleteJob(Long jobId, String ownerEmail);

    Page<JobResponseDTO> getMyJobs(String ownerEmail, Pageable pageable);

    Page<ApplicationListDTO> getApplicationsForJob(Long jobId, String ownerEmail, Pageable pageable);

    ApplicationListDTO updateApplicationStatus(Long applicationId, ApplicationStatusUpdateDTO dto, String ownerEmail);
}
