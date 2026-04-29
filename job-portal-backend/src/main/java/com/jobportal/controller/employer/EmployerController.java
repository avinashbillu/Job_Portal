package com.jobportal.controller.employer;

import com.jobportal.dto.common.ApiResponse;
import com.jobportal.dto.common.JobResponseDTO;
import com.jobportal.dto.employer.*;
import com.jobportal.service.employer.EmployerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employer")
@PreAuthorize("hasRole('EMPLOYER')")
@RequiredArgsConstructor
public class EmployerController {

        private final EmployerService employerService;

        // ========================
        // COMPANY PROFILE
        // ========================

        @PostMapping("/company")
        public ResponseEntity<ApiResponse<CompanyResponseDTO>> createCompany(
                        @Valid @RequestBody CompanyCreateDTO dto,
                        Authentication auth) {
                CompanyResponseDTO company = employerService.createCompany(dto, auth.getName());
                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(ApiResponse.success(company));
        }

        @PutMapping("/company")
        public ResponseEntity<ApiResponse<CompanyResponseDTO>> updateCompany(
                        @Valid @RequestBody CompanyRequestDTO dto,
                        Authentication auth) {
                CompanyResponseDTO company = employerService.updateCompany(dto, auth.getName());
                return ResponseEntity.ok(ApiResponse.success(company));
        }

        @GetMapping("/company/profile")
        public ResponseEntity<ApiResponse<CompanyResponseDTO>> getCompanyProfile(Authentication auth) {
                return ResponseEntity.ok(ApiResponse.success(employerService.getCompanyProfile(auth.getName())));
        }

        @GetMapping("/company/jobs")
        public ResponseEntity<ApiResponse<Page<JobResponseDTO>>> getCompanyJobs(
                        Authentication auth,
                        Pageable pageable) {
                return ResponseEntity.ok(ApiResponse.success(
                                employerService.getCompanyJobs(auth.getName(), pageable)));
        }

        // ========================
        // POSTS MANAGEMENT
        // ========================

        @PostMapping("/company/posts")
        public ResponseEntity<ApiResponse<CompanyPostDTO>> createPost(
                        @Valid @RequestBody CompanyPostDTO dto,
                        Authentication auth) {
                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(ApiResponse.success(employerService.createPost(dto, auth.getName())));
        }

        @GetMapping("/company/posts")
        public ResponseEntity<ApiResponse<Page<CompanyPostDTO>>> getCompanyPosts(
                        Authentication auth,
                        Pageable pageable) {
                return ResponseEntity.ok(ApiResponse.success(
                                employerService.getCompanyPosts(auth.getName(), pageable)));
        }

        // ========================
        // DASHBOARD
        // ========================

        @GetMapping("/dashboard")
        public ResponseEntity<ApiResponse<EmployerDashboardDTO>> getDashboard(Authentication auth) {
                return ResponseEntity.ok(ApiResponse.success(employerService.getDashboard(auth.getName())));
        }

        // ========================
        // JOB MANAGEMENT
        // ========================

        @PostMapping("/jobs")
        public ResponseEntity<ApiResponse<JobResponseDTO>> postJob(
                        @Valid @RequestBody JobCreateDTO dto,
                        Authentication auth) {
                JobResponseDTO job = employerService.postJob(dto, auth.getName());
                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(ApiResponse.success(job));
        }

        @PutMapping("/jobs/{jobId}")
        public ResponseEntity<ApiResponse<JobResponseDTO>> updateJob(
                        @PathVariable Long jobId,
                        @Valid @RequestBody JobUpdateDTO dto,
                        Authentication auth) {
                return ResponseEntity.ok(ApiResponse.success(
                                employerService.updateJob(jobId, dto, auth.getName())));
        }

        @DeleteMapping("/jobs/{jobId}")
        public ResponseEntity<ApiResponse<String>> deleteJob(
                        @PathVariable Long jobId,
                        Authentication auth) {
                employerService.deleteJob(jobId, auth.getName());
                return ResponseEntity.ok(ApiResponse.success("Job deleted successfully"));
        }

        @GetMapping("/jobs")
        public ResponseEntity<ApiResponse<Page<JobResponseDTO>>> getMyJobs(
                        Authentication auth,
                        Pageable pageable) {
                return ResponseEntity.ok(ApiResponse.success(
                                employerService.getMyJobs(auth.getName(), pageable)));
        }

        // ========================
        // APPLICATION MANAGEMENT
        // ========================

        @GetMapping("/jobs/{jobId}/applications")
        public ResponseEntity<ApiResponse<Page<ApplicationListDTO>>> getApplicationsForJob(
                        @PathVariable Long jobId,
                        Authentication auth,
                        Pageable pageable) {
                return ResponseEntity.ok(ApiResponse.success(
                                employerService.getApplicationsForJob(jobId, auth.getName(), pageable)));
        }

        @PutMapping("/applications/{applicationId}/status")
        public ResponseEntity<ApiResponse<ApplicationListDTO>> updateApplicationStatus(
                        @PathVariable Long applicationId,
                        @Valid @RequestBody ApplicationStatusUpdateDTO dto,
                        Authentication auth) {
                return ResponseEntity.ok(ApiResponse.success(
                                employerService.updateApplicationStatus(applicationId, dto, auth.getName())));
        }
}
