package com.jobportal.service.seeker;

import com.jobportal.dto.common.JobResponseDTO;
import com.jobportal.dto.seeker.*;
import com.jobportal.entity.*;
import com.jobportal.repository.*;
import com.jobportal.exception.BusinessException;
import com.jobportal.exception.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class JobSeekerServiceImpl implements JobSeekerService {

        private final JobRepository jobRepository;
        private final UserRepository userRepository;
        private final JobApplicationRepository applicationRepository;
        private final SavedJobRepository savedJobRepository;
        private final JobSeekerProfileRepository profileRepository;

        @Override
        public ProfileResponseDTO getProfile(String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                JobSeekerProfile profile = profileRepository.findByUser(user)
                                .orElseGet(() -> createDefaultProfile(user));
                return mapToProfileDTO(profile);
        }

        private JobSeekerProfile createDefaultProfile(User user) {
                JobSeekerProfile profile = JobSeekerProfile.builder()
                                .user(user)
                                .profileCompleteness(0)
                                .build();
                return profileRepository.save(profile);
        }

        @Override
        public ProfileResponseDTO updateProfile(String email, ProfileUpdateDTO dto) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                JobSeekerProfile profile = profileRepository.findByUser(user)
                                .orElseGet(() -> createDefaultProfile(user));

                // Update fields (simplifying for now, can add more fields as needed)
                profile.setHeadline(dto.getHeadline());
                profile.setBio(dto.getBio());
                profile.setCurrentLocation(dto.getCurrentLocation());
                profile.setSkills(dto.getSkills());
                profile.calculateCompleteness();

                return mapToProfileDTO(profileRepository.save(profile));
        }

        @Override
        public SeekerDashboardDTO getDashboard(String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                JobSeekerProfile profile = profileRepository.findByUser(user)
                                .orElseGet(() -> createDefaultProfile(user));

                long totalApplications = applicationRepository.countByApplicant(user);
                long shortlistedCount = applicationRepository.countByApplicantAndStatus(user,
                                ApplicationStatus.SHORTLISTED);
                long savedJobsCount = savedJobRepository.countByUser(user);

                List<ApplicationResponseDTO> recentApps = applicationRepository
                                .findByApplicantOrderByAppliedAtDesc(user, PageRequest.of(0, 5))
                                .map(this::mapToApplicationDTO)
                                .getContent();

                return SeekerDashboardDTO.builder()
                                .profileCompleteness(profile.getProfileCompleteness())
                                .totalApplications(totalApplications)
                                .shortlistedCount(shortlistedCount)
                                .savedJobsCount(savedJobsCount)
                                .recentApplications(recentApps)
                                .build();
        }

        @Override
        public Page<JobResponseDTO> searchJobs(String keyword, Pageable pageable) {
                // Job search is handled by JobSearchService via the controller.
                // This method exists for interface compliance only.
                throw new UnsupportedOperationException(
                                "Use JobSearchService.searchJobs() instead");
        }

        @Override
        @Transactional
        public String applyForJob(Long jobId, String email, String resumeUrl, String coverLetter) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

                // Enforce application deadline
                if (job.getApplicationDeadline() != null
                                && java.time.LocalDateTime.now().isAfter(job.getApplicationDeadline())) {
                        throw new BusinessException(
                                        "The application deadline for this job has passed.");
                }

                Optional<JobApplication> existingApplication = applicationRepository.findByApplicantAndJob(user, job);

                if (existingApplication.isPresent()) {
                        JobApplication app = existingApplication.get();
                        if (app.getStatus() == ApplicationStatus.WITHDRAWN) {
                                // Allow re-application by resetting status and updating details
                                app.setStatus(ApplicationStatus.APPLIED);
                                app.setResumeUrl(resumeUrl);
                                app.setCoverLetter(coverLetter);
                                app.setAppliedAt(java.time.LocalDateTime.now());
                                applicationRepository.save(app);
                                return "Re-applied successfully";
                        } else {
                                throw new IllegalStateException("You have already applied for this job");
                        }
                }

                JobApplication application = JobApplication.builder()
                                .job(job)
                                .applicant(user)
                                .resumeUrl(resumeUrl)
                                .coverLetter(coverLetter)
                                .status(ApplicationStatus.APPLIED)
                                .build();

                applicationRepository.save(application);
                return "Application submitted successfully";
        }

        @Override
        public Page<ApplicationResponseDTO> getMyApplications(String email, Pageable pageable) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                return applicationRepository.findByApplicant(user, pageable)
                                .map(this::mapToApplicationDTO);
        }

        @Override
        public ApplicationTrackingDTO getApplicationTracking(Long applicationId, String email) {
                JobApplication application = applicationRepository.findById(applicationId)
                                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

                if (!application.getApplicant().getEmail().equals(email)) {
                        throw new org.springframework.security.access.AccessDeniedException("Unauthorized");
                }

                Job job = application.getJob();
                java.time.LocalDate appliedDate = application.getAppliedAt() != null
                                ? application.getAppliedAt().toLocalDate()
                                : null;

                ApplicationStatus currentStatus = application.getStatus();

                java.util.List<ApplicationTrackingDTO.TimelineItem> steps = new java.util.ArrayList<>();

                // Define the logical progression of statuses
                ApplicationStatus[] order = new ApplicationStatus[] {
                                ApplicationStatus.APPLIED,
                                ApplicationStatus.UNDER_REVIEW,
                                ApplicationStatus.SHORTLISTED,
                                ApplicationStatus.INTERVIEW_SCHEDULED,
                                ApplicationStatus.OFFERED
                };

                boolean reachedCurrent = false;
                for (ApplicationStatus step : order) {
                        boolean completed = step.ordinal() <= currentStatus.ordinal()
                                        && currentStatus != ApplicationStatus.REJECTED
                                        && currentStatus != ApplicationStatus.WITHDRAWN;

                        java.time.LocalDate date = null;
                        if (completed) {
                                if (step == ApplicationStatus.APPLIED) {
                                        date = appliedDate;
                                } else {
                                        date = appliedDate;
                                }
                        }

                        steps.add(ApplicationTrackingDTO.TimelineItem.builder()
                                        .status(step.name())
                                        .date(date)
                                        .completed(completed)
                                        .build());

                        if (step == currentStatus) {
                                reachedCurrent = true;
                        }
                }

                // Terminal statuses
                if (currentStatus == ApplicationStatus.REJECTED || currentStatus == ApplicationStatus.WITHDRAWN) {
                        steps.add(ApplicationTrackingDTO.TimelineItem.builder()
                                        .status(currentStatus.name())
                                        .date(appliedDate)
                                        .completed(true)
                                        .build());
                }

                return ApplicationTrackingDTO.builder()
                                .jobTitle(job.getTitle())
                                .company(job.getCompany().getName())
                                .status(currentStatus)
                                .timeline(steps)
                                .build();
        }

        @Override
        @Transactional
        public String withdrawApplication(Long applicationId, String email) {
                JobApplication application = applicationRepository.findById(applicationId)
                                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

                if (!application.getApplicant().getEmail().equals(email)) {
                        throw new org.springframework.security.access.AccessDeniedException("Unauthorized");
                }

                application.setStatus(ApplicationStatus.WITHDRAWN);
                applicationRepository.save(application);
                return "Application withdrawn successfully";
        }

        @Override
        @Transactional
        public String saveJob(Long jobId, String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

                if (savedJobRepository.findByUserAndJob(user, job).isPresent()) {
                        return "Job already saved";
                }

                SavedJob savedJob = SavedJob.builder()
                                .user(user)
                                .job(job)
                                .build();

                savedJobRepository.save(savedJob);
                return "Job saved successfully";
        }

        @Override
        public List<SavedJobResponseDTO> getSavedJobs(String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                return savedJobRepository.findByUser(user).stream()
                                .map(sj -> SavedJobResponseDTO.builder()
                                                .id(sj.getId())
                                                .jobId(sj.getJob().getId())
                                                .jobTitle(sj.getJob().getTitle())
                                                .companyName(sj.getJob().getCompany().getName())
                                                .location(sj.getJob().getLocation())
                                                .savedAt(sj.getSavedAt())
                                                .build())
                                .collect(Collectors.toList());
        }

        @Override
        @Transactional
        public String unsaveJob(Long jobId, String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

                savedJobRepository.findByUserAndJob(user, job)
                                .ifPresent(savedJobRepository::delete);

                return "Job unsaved successfully";
        }

        private ApplicationResponseDTO mapToApplicationDTO(JobApplication app) {
                return ApplicationResponseDTO.builder()
                                .id(app.getId())
                                .jobId(app.getJob().getId())
                                .jobTitle(app.getJob().getTitle())
                                .companyName(app.getJob().getCompany().getName())
                                .location(app.getJob().getLocation())
                                .status(app.getStatus())
                                .appliedAt(app.getAppliedAt())
                                .resumeUrl(app.getResumeUrl())
                                .coverLetter(app.getCoverLetter())
                                .build();
        }

        private ProfileResponseDTO mapToProfileDTO(JobSeekerProfile profile) {
                return ProfileResponseDTO.builder()
                                .id(profile.getId())
                                .email(profile.getUser().getEmail())
                                .fullName(profile.getUser().getFullName())
                                .headline(profile.getHeadline())
                                .bio(profile.getBio())
                                .currentLocation(profile.getCurrentLocation())
                                .preferredLocation(profile.getPreferredLocation())
                                .expectedSalary(profile.getExpectedSalary())
                                .resumeUrl(profile.getResumeUrl())
                                .skills(profile.getSkills())
                                .experienceYears(profile.getExperienceYears())
                                .linkedinUrl(profile.getLinkedinUrl())
                                .githubUrl(profile.getGithubUrl())
                                .portfolioUrl(profile.getPortfolioUrl())
                                .profileCompleteness(profile.getProfileCompleteness())
                                .build();
        }
}
