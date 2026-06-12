import axios, { AxiosHeaders } from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL:
    configuredApiUrl !== undefined
      ? configuredApiUrl
      : 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    const headers =
      config.headers instanceof AxiosHeaders
        ? config.headers
        : new AxiosHeaders(config.headers);
    headers.set('Authorization', `Bearer ${token}`);
    config.headers = headers;
  }
  return config;
});

