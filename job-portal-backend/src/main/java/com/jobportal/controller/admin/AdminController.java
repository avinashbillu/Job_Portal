package com.jobportal.controller.admin;

import com.jobportal.dto.admin.AdminJobListDTO;
import com.jobportal.dto.admin.DashboardStatsDTO;
import com.jobportal.dto.admin.UserListDTO;
import com.jobportal.dto.admin.UserStatusUpdateDTO;
import com.jobportal.dto.common.ApiResponse;
import com.jobportal.service.admin.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // ========================
    // DASHBOARD
    // ========================

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardStatsDTO>> getDashboardStats() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getDashboardStats()));
    }

    // ========================
    // USER MANAGEMENT
    // ========================

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<UserListDTO>>> getAllUsers(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllUsers(pageable)));
    }

    @PutMapping("/users/{userId}/status")
    public ResponseEntity<ApiResponse<UserListDTO>> updateUserStatus(
            @PathVariable Long userId,
            @Valid @RequestBody UserStatusUpdateDTO statusUpdate) {
        return ResponseEntity.ok(ApiResponse.success(adminService.updateUserStatus(userId, statusUpdate)));
    }

    // ========================
    // JOB MANAGEMENT
    // ========================

    @GetMapping("/jobs")
    public ResponseEntity<ApiResponse<Page<AdminJobListDTO>>> getAllJobs(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllJobs(pageable)));
    }

    @DeleteMapping("/jobs/{jobId}")
    public ResponseEntity<ApiResponse<String>> deleteJob(@PathVariable Long jobId) {
        adminService.deleteJob(jobId);
        return ResponseEntity.ok(ApiResponse.success("Job deleted successfully"));
    }
}
