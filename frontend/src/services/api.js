import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errMsg = (e) =>
  e?.response?.data?.message || (e?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Is the backend running on port 5000?' : e?.message || 'Something went wrong');

// Admin-uploaded images are served by the backend at /uploads/...
export const assetUrl = (p) => (!p ? '' : /^https?:|^data:/.test(p) ? p : `${import.meta.env.VITE_ASSET_URL || ''}${p}`);

export default api;
