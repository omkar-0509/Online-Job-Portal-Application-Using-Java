import api from './api';

const jobService = {
  async searchJobs(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/jobs', { params: cleanParams });
    return data;
  },

  async getJobById(jobId) {
    const { data } = await api.get(`/jobs/${jobId}`);
    return data;
  },
};

export default jobService;
