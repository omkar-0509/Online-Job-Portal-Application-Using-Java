import api from './api';

const contactService = {
  async submitMessage(payload) {
    const { data } = await api.post('/contact', payload);
    return data;
  },
};

export default contactService;
