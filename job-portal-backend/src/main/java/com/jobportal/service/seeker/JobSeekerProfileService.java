package com.jobportal.service.seeker;

import com.jobportal.dto.seeker.*;

import java.util.List;

public interface JobSeekerProfileService {
    JobSeekerProfileResponseDTO getProfile(String email);

    JobSeekerProfileResponseDTO updateProfile(String email, JobSeekerProfileRequestDTO dto);

    // Experience
    ExperienceDTO addExperience(String email, ExperienceDTO dto);

    ExperienceDTO updateExperience(String email, Long experienceId, ExperienceDTO dto);

    void deleteExperience(String email, Long experienceId);

    List<ExperienceDTO> getExperiences(String email);

    // Education
    EducationDTO addEducation(String email, EducationDTO dto);

    EducationDTO updateEducation(String email, Long educationId, EducationDTO dto);

    void deleteEducation(String email, Long educationId);

    List<EducationDTO> getEducationList(String email);

    // Skills
    SkillDTO addSkill(String email, SkillDTO dto);

    void deleteSkill(String email, Long skillId);

    List<SkillDTO> getSkills(String email);
}
