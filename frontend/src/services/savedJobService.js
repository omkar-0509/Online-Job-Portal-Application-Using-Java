import api from './api';

const savedJobService = {
  async saveJob(jobId) {
    const { data } = await api.post(`/saved-jobs/${jobId}`);
    return data;
  },

  async getMySavedJobs(params = {}) {
    const { data } = await api.get('/saved-jobs', { params });
    return data;
  },

  async unsaveJob(jobId) {
    await api.delete(`/saved-jobs/${jobId}`);
  },
};

export default savedJobService;
