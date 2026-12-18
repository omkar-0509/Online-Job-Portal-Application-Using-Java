import api from './api';

const adminService = {
  async getDashboardSummary() {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },

  async getUsers(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/admin/users', { params: cleanParams });
    return data;
  },

  async updateUserStatus(userId, status) {
    const { data } = await api.patch(`/admin/users/${userId}/status`, { status });
    return data;
  },

  async getEmployers(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/admin/employers', { params: cleanParams });
    return data;
  },

  async verifyEmployer(employerId, verified) {
    const { data } = await api.patch(`/admin/employers/${employerId}/verify`, { verified });
    return data;
  },

  async getAllJobs(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/admin/jobs', { params: cleanParams });
    return data;
  },

  async updateJobStatus(jobId, status) {
    const { data } = await api.patch(`/admin/jobs/${jobId}/status`, null, { params: { status } });
    return data;
  },

  async listContactMessages(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/admin/contact-messages', { params: cleanParams });
    return data;
  },

  async replyToContactMessage(messageId, payload) {
    const { data } = await api.patch(`/admin/contact-messages/${messageId}/reply`, payload);
    return data;
  },
};

export default adminService;
