import axiosInstance from './axiosInstance';

const seekerApi = {
  // Job Search
  searchJobs: (params = {}) =>
    axiosInstance.get('/jobs/search', {
      params: {
        title: params.title || '',
        location: params.location || '',
        salary: params.salary || '',
        jobType: params.jobType || '',
        page: params.page || 0,
        size: params.size || 10,
        sort: params.sort || 'createdAt,desc',
      },
    }),

  // Apply
  applyToJob: (jobId) =>
    axiosInstance.post(`/jobs/${jobId}/apply`),

  // Saved Jobs
  saveJob: (jobId) =>
    axiosInstance.post(`/seeker/save-job/${jobId}`),

  getSavedJobs: () =>
    axiosInstance.get('/seeker/saved-jobs'),

  // Applications
  getApplications: (page = 0, size = 10) =>
    axiosInstance.get('/seeker/applications', { params: { page, size } }),

  withdrawApplication: (id) =>
    axiosInstance.delete(`/seeker/applications/${id}`),
};

export default seekerApi;
