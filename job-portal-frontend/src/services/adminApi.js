import axiosInstance from './axiosInstance';

const adminApi = {
  getDashboard: () =>
    axiosInstance.get('/admin/dashboard'),

  getUsers: (page = 0, size = 10) =>
    axiosInstance.get('/admin/users', { params: { page, size } }),

  toggleUserStatus: (id) =>
    axiosInstance.put(`/admin/users/${id}/status`),

  getJobs: (page = 0, size = 10) =>
    axiosInstance.get('/admin/jobs', { params: { page, size } }),

  deleteJob: (id) =>
    axiosInstance.delete(`/admin/jobs/${id}`),
};

export default adminApi;
