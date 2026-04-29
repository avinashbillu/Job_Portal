import axiosInstance from './axiosInstance';

const seekerApi = {
  // Job Search
  searchJobs: (params = {}) =>
    axiosInstance.get('/seeker/jobs/search', {
      params: {
        keyword: params.title || '',
        location: params.location || '',
        salary: params.salary || '',
        jobType: params.jobType || '',
        page: params.page || 0,
        size: params.size || 10,
        sort: params.sort || 'createdAt,desc',
      },
    }),
  
  getJobDetails: (jobId) =>
    axiosInstance.get(`/jobs/${jobId}`),

  // Apply
  applyToJob: (jobId) =>
    axiosInstance.post(`/seeker/jobs/${jobId}/apply`),

  // Profile Management
  getProfile: () =>
    axiosInstance.get('/seeker/profile'),

  updateProfile: (data) =>
    axiosInstance.put('/seeker/profile', data),

  // Experience
  getExperiences: () =>
    axiosInstance.get('/seeker/profile/experience'),

  addExperience: (data) =>
    axiosInstance.post('/seeker/profile/experience', data),

  updateExperience: (id, data) =>
    axiosInstance.put(`/seeker/profile/experience/${id}`, data),

  deleteExperience: (id) =>
    axiosInstance.delete(`/seeker/profile/experience/${id}`),

  // Education
  getEducation: () =>
    axiosInstance.get('/seeker/profile/education'),

  addEducation: (data) =>
    axiosInstance.post('/seeker/profile/education', data),

  updateEducation: (id, data) =>
    axiosInstance.put(`/seeker/profile/education/${id}`, data),

  deleteEducation: (id) =>
    axiosInstance.delete(`/seeker/profile/education/${id}`),

  // Skills
  getSkills: () =>
    axiosInstance.get('/seeker/profile/skills'),

  addSkill: (data) =>
    axiosInstance.post('/seeker/profile/skills', data),

  deleteSkill: (id) =>
    axiosInstance.delete(`/seeker/profile/skills/${id}`),

  // Saved Jobs
  saveJob: (jobId) =>
    axiosInstance.post(`/seeker/saved-jobs/${jobId}`),

  getSavedJobs: () =>
    axiosInstance.get('/seeker/saved-jobs'),

  unsaveJob: (jobId) =>
    axiosInstance.delete(`/seeker/saved-jobs/${jobId}`),

  // Applications
  getApplications: (page = 0, size = 10) =>
    axiosInstance.get('/seeker/applications', { params: { page, size } }),

  getApplicationDetails: (applicationId) =>
    axiosInstance.get(`/seeker/applications/${applicationId}`),

  getApplicationTracking: (applicationId) =>
    axiosInstance.get(`/seeker/applications/${applicationId}/tracking`),

  withdrawApplication: (id) =>
    axiosInstance.delete(`/seeker/applications/${id}`),

  // File Upload
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosInstance.post('/seeker/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default seekerApi;
