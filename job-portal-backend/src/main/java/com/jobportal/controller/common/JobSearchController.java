package com.jobportal.controller.common;

import com.jobportal.dto.common.ApiResponse;
import com.jobportal.dto.common.JobResponseDTO;
import com.jobportal.entity.Job;
import com.jobportal.entity.Role;
import com.jobportal.entity.User;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.SavedJobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

/**
 * Public job search API — accessible to all authenticated users.
 * Supports multi-filter search by title, location, salary range, job type, and
 * experience level.
 */
@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobSearchController {

        private final JobRepository jobRepository;
        private final JobApplicationRepository applicationRepository;
        private final SavedJobRepository savedJobRepository;
        private final UserRepository userRepository;

        @GetMapping("/{jobId}")
        public ResponseEntity<ApiResponse<JobResponseDTO>> getJobById(@PathVariable Long jobId) {
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                String email = (auth != null && auth.isAuthenticated()) ? auth.getName() : null;

                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new com.jobportal.exception.ResourceNotFoundException(
                                                "Job not found with id: " + jobId));

                // Increment view count
                job.setViewCount(job.getViewCount() != null ? job.getViewCount() + 1 : 1);
                jobRepository.save(job);

                boolean isApplied = false;
                boolean isSaved = false;

                if (email != null) {
                        Optional<User> userOpt = userRepository.findByEmail(email);
                        if (userOpt.isPresent()) {
                                User user = userOpt.get();
                                if (user.getRole() == Role.JOB_SEEKER) {
                                        isApplied = applicationRepository.existsByApplicantIdAndJobIdAndStatusNot(
                                                        user.getId(), job.getId(),
                                                        com.jobportal.entity.ApplicationStatus.WITHDRAWN);
                                        isSaved = savedJobRepository.existsByUserIdAndJobId(user.getId(), job.getId());
                                }
                        }
                }

                JobResponseDTO dto = JobResponseDTO.builder()
                                .id(job.getId())
                                .title(job.getTitle())
                                .description(job.getDescription())
                                .location(job.getLocation())
                                .skills(job.getSkills())
                                .minSalary(job.getMinSalary())
                                .maxSalary(job.getMaxSalary())
                                .jobType(job.getJobType())
                                .status(job.getJobStatus())
                                .applicationDeadline(job.getApplicationDeadline())
                                .openings(job.getOpenings())
                                .experienceLevel(job.getExperienceLevel())
                                .companyId(job.getCompany().getId())
                                .companyName(job.getCompany().getName())
                                .viewCount(job.getViewCount())
                                .createdAt(job.getCreatedAt())
                                .applied(isApplied)
                                .saved(isSaved)
                                .build();

                return ResponseEntity.ok(ApiResponse.success(dto));
        }
}
