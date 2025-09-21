import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const auth = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
};

// Creator
export const creator = {
  upload: (formData) => api.post('/creator/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Social
export const social = {
  getPosts: () => api.get('/social/posts'),
  createPost: (postData) => api.post('/social/posts', postData),
  voteOnPost: (postId) => api.post(`/social/posts/${postId}/vote`),
  getComments: (postId) => api.get(`/social/posts/${postId}/comments`),
  createComment: (postId, body) => api.post(`/social/posts/${postId}/comments`, { body }),
};

// Player
export const player = {
  getPost: (postId) => api.get(`/player/post/${postId}`),
};

// Concerts
export const concerts = {
  create: (concertData) => api.post('/concerts', concertData),
  get: (concertId) => api.get(`/concerts/${concertId}`),
  getAll: () => api.get('/concerts'),
  getChats: (concertId) => api.get(`/concerts/${concertId}/chats`),
};

export default api;