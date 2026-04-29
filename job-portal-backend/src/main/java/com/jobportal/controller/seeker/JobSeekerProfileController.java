package com.jobportal.controller.seeker;

import com.jobportal.dto.common.ApiResponse;
import com.jobportal.dto.seeker.*;
import com.jobportal.service.seeker.JobSeekerProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seeker/profile")
@PreAuthorize("hasRole('JOB_SEEKER')")
@RequiredArgsConstructor
public class JobSeekerProfileController {

    private final JobSeekerProfileService profileService;

    @GetMapping
    public ResponseEntity<ApiResponse<JobSeekerProfileResponseDTO>> getProfile(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(profileService.getProfile(auth.getName())));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<JobSeekerProfileResponseDTO>> updateProfile(
            @Valid @RequestBody JobSeekerProfileRequestDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(profileService.updateProfile(auth.getName(), dto)));
    }

    // EXPERIENCE
    @PostMapping("/experience")
    public ResponseEntity<ApiResponse<ExperienceDTO>> addExperience(
            @Valid @RequestBody ExperienceDTO dto,
            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(profileService.addExperience(auth.getName(), dto)));
    }

    @PutMapping("/experience/{id}")
    public ResponseEntity<ApiResponse<ExperienceDTO>> updateExperience(
            @PathVariable Long id,
            @Valid @RequestBody ExperienceDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(profileService.updateExperience(auth.getName(), id, dto)));
    }

    @DeleteMapping("/experience/{id}")
    public ResponseEntity<ApiResponse<String>> deleteExperience(
            @PathVariable Long id,
            Authentication auth) {
        profileService.deleteExperience(auth.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Experience deleted successfully"));
    }

    @GetMapping("/experience")
    public ResponseEntity<ApiResponse<List<ExperienceDTO>>> getExperiences(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(profileService.getExperiences(auth.getName())));
    }

    // EDUCATION
    @PostMapping("/education")
    public ResponseEntity<ApiResponse<EducationDTO>> addEducation(
            @Valid @RequestBody EducationDTO dto,
            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(profileService.addEducation(auth.getName(), dto)));
    }

    @PutMapping("/education/{id}")
    public ResponseEntity<ApiResponse<EducationDTO>> updateEducation(
            @PathVariable Long id,
            @Valid @RequestBody EducationDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(profileService.updateEducation(auth.getName(), id, dto)));
    }

    @DeleteMapping("/education/{id}")
    public ResponseEntity<ApiResponse<String>> deleteEducation(
            @PathVariable Long id,
            Authentication auth) {
        profileService.deleteEducation(auth.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Education deleted successfully"));
    }

    @GetMapping("/education")
    public ResponseEntity<ApiResponse<List<EducationDTO>>> getEducationList(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(profileService.getEducationList(auth.getName())));
    }

    // SKILLS
    @PostMapping("/skills")
    public ResponseEntity<ApiResponse<SkillDTO>> addSkill(
            @Valid @RequestBody SkillDTO dto,
            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(profileService.addSkill(auth.getName(), dto)));
    }

    @DeleteMapping("/skills/{id}")
    public ResponseEntity<ApiResponse<String>> deleteSkill(
            @PathVariable Long id,
            Authentication auth) {
        profileService.deleteSkill(auth.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Skill removed successfully"));
    }

    @GetMapping("/skills")
    public ResponseEntity<ApiResponse<List<SkillDTO>>> getSkills(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(profileService.getSkills(auth.getName())));
    }
}
