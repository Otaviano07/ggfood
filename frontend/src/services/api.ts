import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080', // URL base da sua API backend
});

export default api;
