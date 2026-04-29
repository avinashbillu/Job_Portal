package com.jobportal.controller.seeker;

import com.jobportal.dto.common.ApiResponse;
import com.jobportal.dto.seeker.*;
import com.jobportal.service.seeker.JobSearchService;
import com.jobportal.service.seeker.JobSeekerService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seeker")
@PreAuthorize("hasRole('JOB_SEEKER')")
@RequiredArgsConstructor
public class JobSeekerController {

    private final JobSeekerService seekerService;
    private final JobSearchService jobSearchService;

    // ========================
    // DASHBOARD
    // ========================

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<SeekerDashboardDTO>> getDashboard(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(seekerService.getDashboard(auth.getName())));
    }

    // ========================
    // JOB ACTIONS (Unified under /jobs)
    // ========================

    @GetMapping("/jobs/search")
    public ResponseEntity<ApiResponse<Page<JobSearchResponseDTO>>> searchJobs(
            JobSearchRequestDTO request,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(jobSearchService.searchJobs(request, auth.getName())));
    }

    @PostMapping("/jobs/{jobId}/apply")
    public ResponseEntity<ApiResponse<String>> applyForJob(
            @PathVariable Long jobId,
            @RequestParam(required = false) String resumeUrl,
            @RequestParam(required = false) String coverLetter,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(
                seekerService.applyForJob(jobId, auth.getName(), resumeUrl, coverLetter)));
    }

    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<Page<ApplicationResponseDTO>>> getMyApplications(
            Pageable pageable,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(seekerService.getMyApplications(auth.getName(), pageable)));
    }

    @DeleteMapping("/applications/{applicationId}")
    public ResponseEntity<ApiResponse<String>> withdrawApplication(
            @PathVariable Long applicationId,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(
                seekerService.withdrawApplication(applicationId, auth.getName())));
    }

    @GetMapping("/applications/{id}")
    public ResponseEntity<ApiResponse<ApplicationTrackingDTO>> getApplicationTracking(
            @PathVariable Long id,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(
                seekerService.getApplicationTracking(id, auth.getName())));
    }

    // ========================
    // SAVED JOBS
    // ========================

    @PostMapping("/saved-jobs/{jobId}")
    public ResponseEntity<ApiResponse<String>> saveJob(
            @PathVariable Long jobId,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(seekerService.saveJob(jobId, auth.getName())));
    }

    @GetMapping("/saved-jobs")
    public ResponseEntity<ApiResponse<List<SavedJobResponseDTO>>> getSavedJobs(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(seekerService.getSavedJobs(auth.getName())));
    }

    @DeleteMapping("/saved-jobs/{jobId}")
    public ResponseEntity<ApiResponse<String>> unsaveJob(
            @PathVariable Long jobId,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(seekerService.unsaveJob(jobId, auth.getName())));
    }
}
