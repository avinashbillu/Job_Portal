package com.jobportal.service.employer;

import com.jobportal.dto.common.JobResponseDTO;
import com.jobportal.dto.employer.*;
import com.jobportal.dto.seeker.*;
import com.jobportal.entity.*;
import com.jobportal.exception.BusinessException;
import com.jobportal.exception.DuplicateResourceException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.exception.UnauthorizedAccessException;
import com.jobportal.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployerServiceImpl implements EmployerService {
        private final CompanyRepository companyRepository;
        private final JobRepository jobRepository;
        private final JobApplicationRepository applicationRepository;
        private final UserRepository userRepository;
        private final CompanyPostRepository postRepository;
        private final JobSeekerProfileRepository profileRepository;

        // ===========================
        // POST JOB
        // ===========================
        @Override
        public JobResponseDTO postJob(JobCreateDTO dto, String ownerEmail) {

                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                Job job = Job.builder()
                                .title(dto.getTitle())
                                .description(dto.getDescription())
                                .location(dto.getLocation())
                                .skills(dto.getSkills())
                                .minSalary(dto.getMinSalary())
                                .maxSalary(dto.getMaxSalary())
                                .jobType(dto.getJobType())
                                .experienceLevel(dto.getExperienceLevel())
                                .openings(dto.getOpenings())
                                .applicationDeadline(dto.getApplicationDeadline())
                                .company(company)
                                .jobStatus(JobStatus.OPEN)
                                .build();

                jobRepository.save(job);

                return mapToDTO(job);
        }

        // ===========================
        // GET MY JOBS
        // ===========================
        @Override
        public Page<JobResponseDTO> getMyJobs(String ownerEmail, Pageable pageable) {

                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                return jobRepository
                                .findByCompanyIdAndIsDeletedFalse(company.getId(), pageable)
                                .map(this::mapToDTO);
        }

        // ===========================
        // DASHBOARD
        // ===========================
        @Override
        public EmployerDashboardDTO getDashboard(String email) {

                // If the employer has not created a company yet, return an "empty" dashboard
                // instead of throwing, so the UI can still render.
                Company company = companyRepository.findByOwnerEmail(email).orElse(null);
                if (company == null) {
                        return EmployerDashboardDTO.builder()
                                        .companyName("No company profile yet")
                                        .totalJobsPosted(0L)
                                        .activeJobs(0L)
                                        .totalApplicants(0L)
                                        .shortlistedCandidates(0L)
                                        .hiredCandidates(0L)
                                        .build();
                }

                long totalJobs = jobRepository.countByCompanyIdAndIsDeletedFalse(company.getId());
                long openJobs = jobRepository.countByCompanyIdAndIsDeletedFalseAndJobStatus(
                                company.getId(), JobStatus.OPEN);
                long totalApplicants = applicationRepository.countByJobCompanyIdAndStatusNot(company.getId(),
                                ApplicationStatus.WITHDRAWN);
                long shortlistedCandidates = applicationRepository.countByJobCompanyIdAndStatus(
                                company.getId(), ApplicationStatus.SHORTLISTED);
                long hiredCandidates = applicationRepository.countByJobCompanyIdAndStatus(
                                company.getId(), ApplicationStatus.OFFERED);

                return EmployerDashboardDTO.builder()
                                .companyName(company.getName())
                                .totalJobsPosted(totalJobs)
                                .activeJobs(openJobs)
                                .totalApplicants(totalApplicants)
                                .shortlistedCandidates(shortlistedCandidates)
                                .hiredCandidates(hiredCandidates)
                                .build();
        }

        // ===========================
        // SIMPLE DTO MAPPER
        // ===========================
        private JobResponseDTO mapToDTO(Job job) {
                return JobResponseDTO.builder()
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
                                .companyId(job.getCompany() != null ? job.getCompany().getId() : null)
                                .companyName(job.getCompany() != null ? job.getCompany().getName() : null)
                                .viewCount(job.getViewCount())
                                .createdAt(job.getCreatedAt())
                                .build();
        }

        // ===========================
        // UNUSED METHODS (TEMP)
        // ===========================

        @Override
        public CompanyResponseDTO createCompany(CompanyCreateDTO dto, String ownerEmail) {
                User owner = userRepository.findByEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

                if (companyRepository.findByOwnerEmail(ownerEmail).isPresent()) {
                        throw new DuplicateResourceException("Company profile already exists");
                }

                Company company = Company.builder()
                                .name(dto.getName())
                                .description(dto.getDescription())
                                .location(dto.getLocation())
                                .website(dto.getWebsite())
                                .industry(dto.getIndustry())
                                .size(dto.getSize())
                                .logoUrl(dto.getLogoUrl())
                                .owner(owner)
                                .build();

                Company saved = companyRepository.save(company);
                return CompanyResponseDTO.builder()
                                .id(saved.getId())
                                .name(saved.getName())
                                .description(saved.getDescription())
                                .location(saved.getLocation())
                                .website(saved.getWebsite())
                                .industry(saved.getIndustry())
                                .size(saved.getSize())
                                .establishedDate(saved.getEstablishedDate())
                                .companySize(saved.getCompanySize())
                                .headquarters(saved.getHeadquarters())
                                .logoUrl(saved.getLogoUrl())
                                .status(saved.getStatus())
                                .createdAt(saved.getCreatedAt())
                                .updatedAt(saved.getUpdatedAt())
                                .build();
        }

        @Override
        public CompanyResponseDTO updateCompany(CompanyRequestDTO dto, String ownerEmail) {
                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                if (dto.getName() != null) {
                        company.setName(dto.getName());
                }
                if (dto.getDescription() != null) {
                        company.setDescription(dto.getDescription());
                }
                if (dto.getLocation() != null) {
                        company.setLocation(dto.getLocation());
                }
                if (dto.getWebsite() != null) {
                        company.setWebsite(dto.getWebsite());
                }
                if (dto.getIndustry() != null) {
                        company.setIndustry(dto.getIndustry());
                }
                if (dto.getSize() != null) {
                        company.setSize(dto.getSize());
                }
                if (dto.getEstablishedDate() != null) {
                        company.setEstablishedDate(dto.getEstablishedDate());
                }
                if (dto.getCompanySize() != null) {
                        company.setCompanySize(dto.getCompanySize());
                }
                if (dto.getHeadquarters() != null) {
                        company.setHeadquarters(dto.getHeadquarters());
                }
                if (dto.getLogoUrl() != null) {
                        company.setLogoUrl(dto.getLogoUrl());
                }

                Company saved = companyRepository.save(company);
                return CompanyResponseDTO.builder()
                                .id(saved.getId())
                                .name(saved.getName())
                                .description(saved.getDescription())
                                .location(saved.getLocation())
                                .website(saved.getWebsite())
                                .industry(saved.getIndustry())
                                .size(saved.getSize())
                                .establishedDate(saved.getEstablishedDate())
                                .companySize(saved.getCompanySize())
                                .headquarters(saved.getHeadquarters())
                                .logoUrl(saved.getLogoUrl())
                                .status(saved.getStatus())
                                .createdAt(saved.getCreatedAt())
                                .updatedAt(saved.getUpdatedAt())
                                .build();
        }

        @Override
        public CompanyResponseDTO getCompanyProfile(String ownerEmail) {
                User user = userRepository.findByEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

                Company company = companyRepository.findByOwner(user)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                return CompanyResponseDTO.builder()
                                .id(company.getId())
                                .name(company.getName())
                                .description(company.getDescription())
                                .location(company.getLocation())
                                .website(company.getWebsite())
                                .industry(company.getIndustry())
                                .size(company.getSize())
                                .establishedDate(company.getEstablishedDate())
                                .companySize(company.getCompanySize())
                                .headquarters(company.getHeadquarters())
                                .logoUrl(company.getLogoUrl())
                                .status(company.getStatus())
                                .createdAt(company.getCreatedAt())
                                .updatedAt(company.getUpdatedAt())
                                .build();
        }

        // ===========================
        // POSTS MANAGEMENT
        // ===========================
        @Override
        public CompanyPostDTO createPost(CompanyPostDTO dto, String ownerEmail) {
                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                CompanyPost post = CompanyPost.builder()
                                .title(dto.getTitle())
                                .content(dto.getContent())
                                .company(company)
                                .build();

                CompanyPost saved = postRepository.save(post);

                return CompanyPostDTO.builder()
                                .id(saved.getId())
                                .title(saved.getTitle())
                                .content(saved.getContent())
                                .companyId(company.getId())
                                .companyName(company.getName())
                                .createdAt(saved.getCreatedAt())
                                .build();
        }

        @Override
        public Page<CompanyPostDTO> getCompanyPosts(String ownerEmail, Pageable pageable) {
                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                return postRepository.findByCompanyIdOrderByCreatedAtDesc(company.getId(), pageable)
                                .map(post -> CompanyPostDTO.builder()
                                                .id(post.getId())
                                                .title(post.getTitle())
                                                .content(post.getContent())
                                                .companyId(company.getId())
                                                .companyName(company.getName())
                                                .createdAt(post.getCreatedAt())
                                                .build());
        }

        // ===========================
        // COMPANY JOBS
        // ===========================
        @Override
        public Page<JobResponseDTO> getCompanyJobs(String ownerEmail, Pageable pageable) {
                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                return jobRepository.findByCompanyIdAndIsDeletedFalse(company.getId(), pageable)
                                .map(this::mapToDTO);
        }

        @Override
        public JobResponseDTO updateJob(Long jobId, JobUpdateDTO dto, String ownerEmail) {
                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

                if (!job.getCompany().getId().equals(company.getId())) {
                        throw new UnauthorizedAccessException("You do not have access to this job");
                }

                if (dto.getTitle() != null) {
                        job.setTitle(dto.getTitle());
                }
                if (dto.getDescription() != null) {
                        job.setDescription(dto.getDescription());
                }
                if (dto.getLocation() != null) {
                        job.setLocation(dto.getLocation());
                }
                if (dto.getSkills() != null) {
                        job.setSkills(dto.getSkills());
                }
                if (dto.getMinSalary() != null) {
                        job.setMinSalary(dto.getMinSalary());
                }
                if (dto.getMaxSalary() != null) {
                        job.setMaxSalary(dto.getMaxSalary());
                }
                if (dto.getJobType() != null) {
                        job.setJobType(dto.getJobType());
                }
                if (dto.getStatus() != null) {
                        job.setJobStatus(dto.getStatus());
                }
                if (dto.getApplicationDeadline() != null) {
                        job.setApplicationDeadline(dto.getApplicationDeadline());
                }
                if (dto.getOpenings() != null) {
                        job.setOpenings(dto.getOpenings());
                }
                if (dto.getExperienceLevel() != null) {
                        job.setExperienceLevel(dto.getExperienceLevel());
                }

                Job saved = jobRepository.save(job);
                return mapToDTO(saved);
        }

        @Override
        public void deleteJob(Long jobId, String ownerEmail) {
                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

                if (!job.getCompany().getId().equals(company.getId())) {
                        throw new UnauthorizedAccessException("You do not have access to this job");
                }

                job.setJobStatus(JobStatus.DELETED);
                job.setIsDeleted(true);
                jobRepository.save(job);
        }

        @Override
        public Page<ApplicationListDTO> getApplicationsForJob(Long jobId, String ownerEmail, Pageable pageable) {
                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

                if (!job.getCompany().getId().equals(company.getId())) {
                        throw new UnauthorizedAccessException("You do not have access to this job");
                }

                return applicationRepository.findByJobAndStatusNot(job, ApplicationStatus.WITHDRAWN, pageable)
                                .map(application -> {
                                        ApplicationListDTO dto = ApplicationListDTO.builder()
                                                        .id(application.getId())
                                                        .jobId(job.getId())
                                                        .jobTitle(job.getTitle())
                                                        .applicantName(application.getApplicant().getFullName())
                                                        .applicantEmail(application.getApplicant().getEmail())
                                                        .resumeUrl(application.getResumeUrl())
                                                        .coverLetter(application.getCoverLetter())
                                                        .status(application.getStatus())
                                                        .appliedAt(application.getAppliedAt())
                                                        .build();

                                        // Load full profile for the applicant
                                        profileRepository.findByUser(application.getApplicant())
                                                        .ifPresent(profile -> dto.setApplicantProfile(
                                                                        mapToResponseDTO(profile)));

                                        return dto;
                                });
        }

        @Override
        public ApplicationListDTO updateApplicationStatus(Long applicationId, ApplicationStatusUpdateDTO dto,
                        String ownerEmail) {
                Company company = companyRepository.findByOwnerEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

                JobApplication application = applicationRepository.findById(applicationId)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Application not found with id: " + applicationId));

                Job job = application.getJob();
                if (!job.getCompany().getId().equals(company.getId())) {
                        throw new UnauthorizedAccessException("You do not have access to this application");
                }

                ApplicationStatus newStatus = dto.getStatus();
                application.setStatus(newStatus);
                JobApplication saved = applicationRepository.save(application);

                ApplicationListDTO responseDto = ApplicationListDTO.builder()
                                .id(saved.getId())
                                .jobId(job.getId())
                                .jobTitle(job.getTitle())
                                .applicantName(saved.getApplicant().getFullName())
                                .applicantEmail(saved.getApplicant().getEmail())
                                .resumeUrl(saved.getResumeUrl())
                                .coverLetter(saved.getCoverLetter())
                                .status(saved.getStatus())
                                .appliedAt(saved.getAppliedAt())
                                .build();

                profileRepository.findByUser(saved.getApplicant())
                                .ifPresent(profile -> responseDto.setApplicantProfile(mapToResponseDTO(profile)));

                return responseDto;
        }

        private JobSeekerProfileResponseDTO mapToResponseDTO(JobSeekerProfile profile) {
                return JobSeekerProfileResponseDTO.builder()
                                .id(profile.getId())
                                .fullName(profile.getUser().getFullName())
                                .email(profile.getUser().getEmail())
                                .headline(profile.getHeadline())
                                .summary(profile.getBio())
                                .location(profile.getCurrentLocation())
                                .profileImageUrl(profile.getProfileImageUrl())
                                .linkedInUrl(profile.getLinkedinUrl())
                                .portfolioUrl(profile.getPortfolioUrl())
                                .phoneNumber(profile.getPhoneNumber())
                                .yearsOfExperience(profile.getExperienceYears())
                                .currentCompany(profile.getCurrentCompany())
                                .currentRole(profile.getCurrentRole())
                                .experiences(profile.getExperiences().stream()
                                                .map(this::mapToExperienceDTO)
                                                .collect(Collectors.toList()))
                                .education(profile.getEducation().stream()
                                                .map(this::mapToEducationDTO)
                                                .collect(Collectors.toList()))
                                .skills(profile.getSkillsList().stream()
                                                .map(this::mapToSkillDTO)
                                                .collect(Collectors.toList()))
                                .profileCompleteness(profile.getProfileCompleteness())
                                .build();
        }

        private ExperienceDTO mapToExperienceDTO(Experience exp) {
                return ExperienceDTO.builder()
                                .id(exp.getId())
                                .companyName(exp.getCompanyName())
                                .role(exp.getRole())
                                .description(exp.getDescription())
                                .startDate(exp.getStartDate())
                                .endDate(exp.getEndDate())
                                .currentlyWorking(exp.getCurrentlyWorking())
                                .build();
        }

        private EducationDTO mapToEducationDTO(Education edu) {
                return EducationDTO.builder()
                                .id(edu.getId())
                                .institution(edu.getInstitution())
                                .degree(edu.getDegree())
                                .fieldOfStudy(edu.getFieldOfStudy())
                                .startDate(edu.getStartDate())
                                .endDate(edu.getEndDate())
                                .grade(edu.getGrade())
                                .build();
        }

        private SkillDTO mapToSkillDTO(Skill skill) {
                return SkillDTO.builder()
                                .id(skill.getId())
                                .name(skill.getName())
                                .build();
        }
}
