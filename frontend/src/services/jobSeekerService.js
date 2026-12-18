import api from './api';

const jobSeekerService = {
  async getMyProfile() {
    const { data } = await api.get('/job-seeker/profile');
    return data;
  },

  async updateMyProfile(payload) {
    const { data } = await api.put('/job-seeker/profile', payload);
    return data;
  },
};

export default jobSeekerService;
