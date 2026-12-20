import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ──────────────────────────────────────────────────────────────────
export const register = (data) => API.post('/auth/register', data);
export const login    = (data) => API.post('/auth/login', data);

// ─── User ──────────────────────────────────────────────────────────────────
export const getMe      = ()     => API.get('/user/me');
export const getHistory = ()     => API.get('/user/history');

// ─── Image Generation ──────────────────────────────────────────────────────
export const textToImage   = (prompt)              => API.post('/text-to-image',   { prompt });
export const imageToImage  = (prompt, imagePath)   => API.post('/image-to-image',  { prompt, imagePath });
export const imageToText = (prompt, imageFile) => {
  const formData = new FormData();

  formData.append("prompt", prompt);
  formData.append("image", imageFile);

  return API.post("/image-to-text", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
export default API;