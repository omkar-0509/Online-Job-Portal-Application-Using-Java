import api from './api';

const resumeService = {
  async uploadResume(file, title, primary = false) {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    formData.append('primary', String(primary));

    const { data } = await api.post('/resumes', formData);
    return data;
  },

  async getMyResumes() {
    const { data } = await api.get('/resumes');
    return data;
  },

  async setPrimaryResume(resumeId) {
    const { data } = await api.patch(`/resumes/${resumeId}/primary`);
    return data;
  },

  async downloadResume(resumeId) {
    const response = await api.get(`/resumes/${resumeId}/download`, {
      responseType: 'blob',
    });
    return response;
  },

  async deleteResume(resumeId) {
    await api.delete(`/resumes/${resumeId}`);
  },
};

export default resumeService;
