package com.jobportal.service.seeker;

import com.jobportal.dto.seeker.*;
import com.jobportal.entity.*;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.exception.UnauthorizedAccessException;
import com.jobportal.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobSeekerProfileServiceImpl implements JobSeekerProfileService {

    private final JobSeekerProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final ExperienceRepository experienceRepository;
    private final EducationRepository educationRepository;
    private final SkillRepository skillRepository;

    @Override
    @Transactional
    public JobSeekerProfileResponseDTO getProfile(String email) {
        JobSeekerProfile profile = getProfileByEmail(email);
        return mapToResponseDTO(profile);
    }

    @Override
    @Transactional
    public JobSeekerProfileResponseDTO updateProfile(String email, JobSeekerProfileRequestDTO dto) {
        JobSeekerProfile profile = getProfileByEmail(email);

        if (dto.getFullName() != null) {
            User user = profile.getUser();
            user.setFullName(dto.getFullName());
            userRepository.save(user);
        }

        if (dto.getHeadline() != null)
            profile.setHeadline(dto.getHeadline());
        if (dto.getSummary() != null)
            profile.setBio(dto.getSummary());
        if (dto.getLocation() != null)
            profile.setCurrentLocation(dto.getLocation());
        if (dto.getProfileImageUrl() != null)
            profile.setProfileImageUrl(dto.getProfileImageUrl());
        if (dto.getLinkedInUrl() != null)
            profile.setLinkedinUrl(dto.getLinkedInUrl());
        if (dto.getPortfolioUrl() != null)
            profile.setPortfolioUrl(dto.getPortfolioUrl());
        if (dto.getPhoneNumber() != null)
            profile.setPhoneNumber(dto.getPhoneNumber());
        if (dto.getYearsOfExperience() != null)
            profile.setExperienceYears(dto.getYearsOfExperience());
        if (dto.getCurrentCompany() != null)
            profile.setCurrentCompany(dto.getCurrentCompany());
        if (dto.getCurrentRole() != null)
            profile.setCurrentRole(dto.getCurrentRole());

        profile.setUpdatedAt(LocalDateTime.now());
        profile.calculateCompleteness();
        return mapToResponseDTO(profileRepository.save(profile));
    }

    // Experience
    @Override
    @Transactional
    public ExperienceDTO addExperience(String email, ExperienceDTO dto) {
        JobSeekerProfile profile = getProfileByEmail(email);
        Experience experience = Experience.builder()
                .companyName(dto.getCompanyName())
                .role(dto.getRole())
                .description(dto.getDescription())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .currentlyWorking(dto.getCurrentlyWorking())
                .jobSeekerProfile(profile)
                .build();
        Experience saved = experienceRepository.save(experience);
        profile.calculateCompleteness();
        profileRepository.save(profile);
        return mapToExperienceDTO(saved);
    }

    @Override
    @Transactional
    public ExperienceDTO updateExperience(String email, Long experienceId, ExperienceDTO dto) {
        Experience experience = experienceRepository.findById(experienceId)
                .orElseThrow(() -> new ResourceNotFoundException("Experience not found"));

        validateOwnership(email, experience.getJobSeekerProfile());

        experience.setCompanyName(dto.getCompanyName());
        experience.setRole(dto.getRole());
        experience.setDescription(dto.getDescription());
        experience.setStartDate(dto.getStartDate());
        experience.setEndDate(dto.getEndDate());
        experience.setCurrentlyWorking(dto.getCurrentlyWorking());
        experience.setUpdatedAt(LocalDateTime.now());

        return mapToExperienceDTO(experienceRepository.save(experience));
    }

    @Override
    @Transactional
    public void deleteExperience(String email, Long experienceId) {
        Experience experience = experienceRepository.findById(experienceId)
                .orElseThrow(() -> new ResourceNotFoundException("Experience not found"));
        validateOwnership(email, experience.getJobSeekerProfile());
        experienceRepository.delete(experience);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExperienceDTO> getExperiences(String email) {
        JobSeekerProfile profile = getProfileByEmail(email);
        return experienceRepository.findByJobSeekerProfileIdOrderByStartDateDesc(profile.getId())
                .stream().map(this::mapToExperienceDTO).collect(Collectors.toList());
    }

    // Education
    @Override
    @Transactional
    public EducationDTO addEducation(String email, EducationDTO dto) {
        JobSeekerProfile profile = getProfileByEmail(email);
        Education education = Education.builder()
                .institution(dto.getInstitution())
                .degree(dto.getDegree())
                .fieldOfStudy(dto.getFieldOfStudy())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .grade(dto.getGrade())
                .jobSeekerProfile(profile)
                .build();
        return mapToEducationDTO(educationRepository.save(education));
    }

    @Override
    @Transactional
    public EducationDTO updateEducation(String email, Long educationId, EducationDTO dto) {
        Education education = educationRepository.findById(educationId)
                .orElseThrow(() -> new ResourceNotFoundException("Education not found"));
        validateOwnership(email, education.getJobSeekerProfile());

        education.setInstitution(dto.getInstitution());
        education.setDegree(dto.getDegree());
        education.setFieldOfStudy(dto.getFieldOfStudy());
        education.setStartDate(dto.getStartDate());
        education.setEndDate(dto.getEndDate());
        education.setGrade(dto.getGrade());
        education.setUpdatedAt(LocalDateTime.now());

        return mapToEducationDTO(educationRepository.save(education));
    }

    @Override
    @Transactional
    public void deleteEducation(String email, Long educationId) {
        Education education = educationRepository.findById(educationId)
                .orElseThrow(() -> new ResourceNotFoundException("Education not found"));
        validateOwnership(email, education.getJobSeekerProfile());
        educationRepository.delete(education);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EducationDTO> getEducationList(String email) {
        JobSeekerProfile profile = getProfileByEmail(email);
        return educationRepository.findByJobSeekerProfileIdOrderByStartDateDesc(profile.getId())
                .stream().map(this::mapToEducationDTO).collect(Collectors.toList());
    }

    // Skills
    @Override
    @Transactional
    public SkillDTO addSkill(String email, SkillDTO dto) {
        JobSeekerProfile profile = getProfileByEmail(email);
        Skill skill = Skill.builder()
                .name(dto.getName())
                .jobSeekerProfile(profile)
                .build();
        return mapToSkillDTO(skillRepository.save(skill));
    }

    @Override
    @Transactional
    public void deleteSkill(String email, Long skillId) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));
        validateOwnership(email, skill.getJobSeekerProfile());
        skillRepository.delete(skill);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SkillDTO> getSkills(String email) {
        JobSeekerProfile profile = getProfileByEmail(email);
        return skillRepository.findByJobSeekerProfileId(profile.getId())
                .stream().map(this::mapToSkillDTO).collect(Collectors.toList());
    }

    // Helper methods
    private JobSeekerProfile getProfileByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return profileRepository.findByUser(user)
                .orElseGet(() -> {
                    JobSeekerProfile newProfile = JobSeekerProfile.builder()
                            .user(user)
                            .profileCompleteness(0)
                            .build();
                    return profileRepository.save(newProfile);
                });
    }

    private void validateOwnership(String email, JobSeekerProfile profile) {
        if (!profile.getUser().getEmail().equals(email)) {
            throw new UnauthorizedAccessException("You do not have permission to modify this section");
        }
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
                .experiences(
                        profile.getExperiences().stream().map(this::mapToExperienceDTO).collect(Collectors.toList()))
                .education(profile.getEducation().stream().map(this::mapToEducationDTO).collect(Collectors.toList()))
                .skills(profile.getSkillsList().stream().map(this::mapToSkillDTO).collect(Collectors.toList()))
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
