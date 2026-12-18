import api from './api';

const authService = {
  async registerJobSeeker(payload) {
    const { data } = await api.post('/auth/register/job-seeker', payload);
    return data;
  },

  async registerEmployer(payload) {
    const { data } = await api.post('/auth/register/employer', payload);
    return data;
  },

  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  async getCurrentUser() {
    const { data } = await api.get('/auth/me');
    return data;
  },

  async changePassword(payload) {
    await api.patch('/auth/change-password', payload);
  },
};

export default authService;
