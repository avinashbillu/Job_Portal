import axiosInstance from './axiosInstance';

const employerApi = {
  // Company
  createCompany: (data) =>
    axiosInstance.post('/employer/company', data),

  updateCompany: (data) =>
    axiosInstance.put('/employer/company', data),

  getCompanyProfile: () =>
    axiosInstance.get('/employer/company/profile'),

  // Jobs CRUD
  createJob: (data) =>
    axiosInstance.post('/employer/jobs', data),

  updateJob: (id, data) =>
    axiosInstance.put(`/employer/jobs/${id}`, data),

  deleteJob: (id) =>
    axiosInstance.delete(`/employer/jobs/${id}`),

  getJobs: (page = 0, size = 10) =>
    axiosInstance.get('/employer/jobs', { params: { page, size } }),

  getCompanyJobs: (page = 0, size = 10) =>
    axiosInstance.get('/employer/company/jobs', { params: { page, size } }),

  getDashboard: () =>
    axiosInstance.get('/employer/dashboard'),

  // Posts
  getCompanyPosts: (page = 0, size = 10) =>
    axiosInstance.get('/employer/company/posts', { params: { page, size } }),

  createCompanyPost: (data) =>
    axiosInstance.post('/employer/company/posts', data),

  // Applications
  getApplications: (jobId) =>
    axiosInstance.get(`/employer/jobs/${jobId}/applications`),

  updateApplicationStatus: (applicationId, status) =>
    axiosInstance.put(`/employer/applications/${applicationId}/status`, { status }),

  // File Upload
  uploadCompanyLogo: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosInstance.post('/employer/company/logo/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default employerApi;
