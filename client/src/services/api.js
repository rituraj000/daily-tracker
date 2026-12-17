import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('ias_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth
export const loginUser = (credentials) => api.post('/auth/login', credentials);
export const getMe = () => api.get('/auth/me');

// Tasks
export const getTasks = () => api.get('/tasks');
export const createTask = (task) => api.post('/tasks', task);
export const updateTask = (id) => api.patch(`/tasks/${id}`);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const getTaskStats = (params) => api.get('/tasks/stats', { params });
export const getCompletedTasks = () => api.get('/tasks/completed');

// Timer
export const getTimer = () => api.get('/timer');
export const startTimer = () => api.post('/timer/start');
export const pauseTimer = () => api.post('/timer/pause');
export const resetTimer = () => api.post('/timer/reset');

// Exams
export const getExams = () => api.get('/exams');
export const createExam = (exam) => api.post('/exams', exam);
export const deleteExam = (id) => api.delete(`/exams/${id}`);

// Streak
export const getStreak = () => api.get('/streak');

export default api;
