package com.jobportal.service.seeker;

import com.jobportal.dto.common.JobResponseDTO;
import com.jobportal.dto.seeker.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface JobSeekerService {

    ProfileResponseDTO getProfile(String email);

    ProfileResponseDTO updateProfile(String email, ProfileUpdateDTO dto);

    SeekerDashboardDTO getDashboard(String email);

    Page<JobResponseDTO> searchJobs(String keyword, Pageable pageable);

    String applyForJob(Long jobId, String email, String resumeUrl, String coverLetter);

    Page<ApplicationResponseDTO> getMyApplications(String email, Pageable pageable);

    String withdrawApplication(Long applicationId, String email);

    String saveJob(Long jobId, String email);

    List<SavedJobResponseDTO> getSavedJobs(String email);

    String unsaveJob(Long jobId, String email);

    ApplicationTrackingDTO getApplicationTracking(Long applicationId, String email);
}
