import api from './api';

const applicationService = {
  async applyToJob(payload) {
    const { data } = await api.post('/applications', payload);
    return data;
  },

  async getMyApplications(params = {}) {
    const { data } = await api.get('/applications', { params });
    return data;
  },

  async withdrawApplication(applicationId) {
    const { data } = await api.patch(`/applications/${applicationId}/withdraw`);
    return data;
  },
};

export default applicationService;
