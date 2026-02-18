package com.jobportal.controller.common;

import com.jobportal.dto.common.ApiResponse;
import com.jobportal.dto.common.JobResponseDTO;
import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobType;
import com.jobportal.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

        @GetMapping("/search")
        public ResponseEntity<ApiResponse<Page<JobResponseDTO>>> searchJobs(
                        @RequestParam(required = false) String title,
                        @RequestParam(required = false) String location,
                        @RequestParam(required = false) Double minSalary,
                        @RequestParam(required = false) Double maxSalary,
                        @RequestParam(required = false) JobType jobType,
                        @RequestParam(required = false) ExperienceLevel experienceLevel,
                        Pageable pageable) {

                Page<Job> jobs = jobRepository.advancedSearch(
                                title, location, minSalary, maxSalary, jobType, experienceLevel, pageable);

                Page<JobResponseDTO> result = jobs.map(job -> JobResponseDTO.builder()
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
                                .build());

                return ResponseEntity.ok(ApiResponse.success(result));
        }

        @GetMapping("/{jobId}")
        public ResponseEntity<ApiResponse<JobResponseDTO>> getJobById(@PathVariable Long jobId) {
                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new com.jobportal.exception.ResourceNotFoundException(
                                                "Job not found with id: " + jobId));

                // Increment view count
                job.setViewCount(job.getViewCount() != null ? job.getViewCount() + 1 : 1);
                jobRepository.save(job);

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
                                .build();

                return ResponseEntity.ok(ApiResponse.success(dto));
        }
}
