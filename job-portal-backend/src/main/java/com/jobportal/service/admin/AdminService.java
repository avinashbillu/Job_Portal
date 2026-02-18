package com.jobportal.service.admin;

import com.jobportal.dto.admin.AdminJobListDTO;
import com.jobportal.dto.admin.DashboardStatsDTO;
import com.jobportal.dto.admin.UserListDTO;
import com.jobportal.dto.admin.UserStatusUpdateDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AdminService {

    DashboardStatsDTO getDashboardStats();

    Page<UserListDTO> getAllUsers(Pageable pageable);

    UserListDTO updateUserStatus(Long userId, UserStatusUpdateDTO statusUpdate);

    Page<AdminJobListDTO> getAllJobs(Pageable pageable);

    void deleteJob(Long jobId);
}
