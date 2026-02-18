package com.jobportal.service.seeker;

import com.jobportal.dto.common.JobResponseDTO;
import com.jobportal.dto.seeker.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JobSeekerServiceImpl implements JobSeekerService {

    @Override
    public ProfileResponseDTO getProfile(String email) {
        return null;
    }

    @Override
    public ProfileResponseDTO updateProfile(String email, ProfileUpdateDTO dto) {
        return null;
    }

    @Override
    public SeekerDashboardDTO getDashboard(String email) {
        return null;
    }

    @Override
    public Page<JobResponseDTO> searchJobs(String keyword, Pageable pageable) {
        return null;
    }

    @Override
    public String applyForJob(Long jobId, String email, String resumeUrl, String coverLetter) {
        return null;
    }

    @Override
    public List<ApplicationResponseDTO> getMyApplications(String email) {
        return null;
    }

    @Override
    public String withdrawApplication(Long applicationId, String email) {
        return null;
    }

    @Override
    public String saveJob(Long jobId, String email) {
        return null;
    }

    @Override
    public List<SavedJobResponseDTO> getSavedJobs(String email) {
        return null;
    }

    @Override
    public String unsaveJob(Long jobId, String email) {
        return null;
    }
}
