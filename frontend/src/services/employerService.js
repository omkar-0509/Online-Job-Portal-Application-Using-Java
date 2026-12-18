import api from './api';

const employerService = {
  async listVerifiedEmployers(params = {}) {
    const { data } = await api.get('/employers', { params });
    return data;
  },

  async getPublicProfile(employerId) {
    const { data } = await api.get(`/employers/${employerId}`);
    return data;
  },

  async getMyProfile() {
    const { data } = await api.get('/employer/profile');
    return data;
  },

  async updateMyProfile(payload) {
    const { data } = await api.put('/employer/profile', payload);
    return data;
  },

  async createJob(payload) {
    const { data } = await api.post('/employer/jobs', payload);
    return data;
  },

  async getMyJobs(params = {}) {
    const { data } = await api.get('/employer/jobs', { params });
    return data;
  },

  async getMyJobById(jobId) {
    const { data } = await api.get(`/employer/jobs/${jobId}`);
    return data;
  },

  async updateJob(jobId, payload) {
    const { data } = await api.put(`/employer/jobs/${jobId}`, payload);
    return data;
  },

  async deleteJob(jobId) {
    await api.delete(`/employer/jobs/${jobId}`);
  },

  async getApplicationsForJob(jobId, params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get(`/employer/jobs/${jobId}/applications`, { params: cleanParams });
    return data;
  },

  async updateApplicationStatus(applicationId, payload) {
    const { data } = await api.patch(`/employer/applications/${applicationId}/status`, payload);
    return data;
  },

  async downloadApplicantResume(applicationId) {
    const response = await api.get(`/employer/applications/${applicationId}/resume/download`, {
      responseType: 'blob',
    });
    return response;
  },
};

export default employerService;
