package com.jobportal.service.admin;

import com.jobportal.dto.admin.AdminJobListDTO;
import com.jobportal.dto.admin.DashboardStatsDTO;
import com.jobportal.dto.admin.UserListDTO;
import com.jobportal.dto.admin.UserStatusUpdateDTO;
import com.jobportal.entity.*;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardStatsDTO getDashboardStats() {
        return DashboardStatsDTO.builder()
                .totalUsers(userRepository.count())
                .totalEmployers(userRepository.countByRole(Role.EMPLOYER))
                .activeEmployers(userRepository.countByRoleAndIsActiveTrue(Role.EMPLOYER))
                .totalJobSeekers(userRepository.countByRole(Role.JOB_SEEKER))
                .totalJobs(jobRepository.countByIsDeletedFalse())
                .activeJobs(jobRepository.countByIsDeletedFalseAndJobStatus(JobStatus.OPEN))
                .totalApplications(applicationRepository.count())
                .pendingApprovalUsers(userRepository.countByStatus(UserStatus.PENDING_APPROVAL))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserListDTO> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable)
                .map(user -> UserListDTO.builder()
                        .id(user.getId())
                        .fullName(user.getFullName())
                        .email(user.getEmail())
                        .role(user.getRole())
                        .status(user.getStatus())
                        .isActive(user.getIsActive())
                        .createdAt(user.getCreatedAt())
                        .build());
    }

    @Override
    public UserListDTO updateUserStatus(Long userId, UserStatusUpdateDTO statusUpdate) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        user.setStatus(statusUpdate.getStatus());

        // Suspend/ban = deactivate, active = activate
        if (statusUpdate.getStatus() == UserStatus.SUSPENDED ||
                statusUpdate.getStatus() == UserStatus.BANNED) {
            user.setIsActive(false);
        } else if (statusUpdate.getStatus() == UserStatus.ACTIVE) {
            user.setIsActive(true);
        }

        User saved = userRepository.save(user);

        return UserListDTO.builder()
                .id(saved.getId())
                .fullName(saved.getFullName())
                .email(saved.getEmail())
                .role(saved.getRole())
                .status(saved.getStatus())
                .isActive(saved.getIsActive())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminJobListDTO> getAllJobs(Pageable pageable) {
        return jobRepository.findAll(pageable)
                .map(job -> AdminJobListDTO.builder()
                        .id(job.getId())
                        .title(job.getTitle())
                        .companyName(job.getCompany().getName())
                        .location(job.getLocation())
                        .status(job.getJobStatus())
                        .isDeleted(job.getIsDeleted())
                        .applicantCount(job.getApplications().size())
                        .createdAt(job.getCreatedAt())
                        .build());
    }

    @Override
    public void deleteJob(Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        // Admin performs hard soft-delete — marks as DELETED status + isDeleted flag
        job.setJobStatus(JobStatus.DELETED);
        job.setIsDeleted(true);
        jobRepository.save(job);
    }
}
