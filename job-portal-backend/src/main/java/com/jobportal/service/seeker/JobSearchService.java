package com.jobportal.service.seeker;

import com.jobportal.dto.seeker.JobSearchRequestDTO;
import com.jobportal.dto.seeker.JobSearchResponseDTO;
import com.jobportal.entity.Job;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.SavedJobRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.entity.User;
import com.jobportal.specification.JobSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class JobSearchService {

    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<JobSearchResponseDTO> searchJobs(JobSearchRequestDTO request, String currentUserEmail) {
        Sort sort = request.getDirection().equalsIgnoreCase("ASC")
                ? Sort.by(request.getSortBy()).ascending()
                : Sort.by(request.getSortBy()).descending();

        Pageable pageable = PageRequest.of(request.getPage(), request.getSize(), sort);

        Specification<Job> spec = JobSpecification.getSearchSpecification(request);

        Page<Job> jobs = jobRepository.findAll(spec, pageable);

        User currentUser = null;
        if (currentUserEmail != null) {
            currentUser = userRepository.findByEmail(currentUserEmail).orElse(null);
        }

        final User finalUser = currentUser;
        return jobs.map(job -> mapToResponseDTO(job, finalUser));
    }

    private JobSearchResponseDTO mapToResponseDTO(Job job, User user) {
        boolean isApplied = false;
        boolean isSaved = false;

        if (user != null) {
            isApplied = applicationRepository.existsByApplicantIdAndJobIdAndStatusNot(
                    user.getId(), job.getId(), com.jobportal.entity.ApplicationStatus.WITHDRAWN);
            isSaved = savedJobRepository.existsByUserIdAndJobId(user.getId(), job.getId());
        }

        return JobSearchResponseDTO.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .location(job.getLocation())
                .skills(job.getSkills())
                .minSalary(job.getMinSalary())
                .maxSalary(job.getMaxSalary())
                .jobType(job.getJobType())
                .jobStatus(job.getJobStatus())
                .experienceLevel(job.getExperienceLevel())
                .companyName(job.getCompany().getName())
                .companyLogoUrl(job.getCompany().getLogoUrl())
                .createdAt(job.getCreatedAt())
                .applied(isApplied)
                .saved(isSaved)
                .build();
    }
}
