import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const refreshToken = localStorage.getItem('refresh_token')
        
        if (refreshToken) {
          // Try to refresh token
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken
          })
          
          const { access_token, refresh_token } = response.data
          localStorage.setItem('access_token', access_token)
          localStorage.setItem('refresh_token', refresh_token)
          
          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${access_token}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed - logout
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
      }
    }
    
    return Promise.reject(error)
  }
)

export default api

// Auth API
export const authAPI = {
  login: (username, password) => {
    const formData = new FormData()
    formData.append('username', username)
    formData.append('password', password)
    return api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  register: (userData) => api.post('/auth/register', userData),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  refresh: (refreshToken) => api.post('/auth/refresh', { refresh_token: refreshToken })
}

// Users API
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  activate: (id) => api.post(`/users/${id}/activate`),
  getStats: (id) => api.get(`/users/${id}/stats`)
}

// Subjects API
export const subjectsAPI = {
  getAll: (params) => api.get('/subjects', { params }),
  getById: (id) => api.get(`/subjects/${id}`),
  create: (data) => api.post('/subjects', data),
  update: (id, data) => api.put(`/subjects/${id}`, data),
  delete: (id) => api.delete(`/subjects/${id}`)
}

// Lessons API
export const lessonsAPI = {
  getAll: (params) => api.get('/lessons', { params }),
  getById: (id) => api.get(`/lessons/${id}`),
  getContent: (id) => api.get(`/lessons/${id}/content`),
  create: (data) => api.post('/lessons', data),
  update: (id, data) => api.put(`/lessons/${id}`, data),
  delete: (id) => api.delete(`/lessons/${id}`),
  download: (id, contentType) => api.post(`/lessons/${id}/download`, { content_type: contentType }),
  uploadFile: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/lessons/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }
}

// Quizzes API
export const quizzesAPI = {
  getAll: (params) => api.get('/quizzes', { params }),
  getById: (id) => api.get(`/quizzes/${id}`),
  create: (data) => api.post('/quizzes', data),
  update: (id, data) => api.put(`/quizzes/${id}`, data),
  delete: (id) => api.delete(`/quizzes/${id}`),
  submit: (id, answers) => api.post(`/quizzes/${id}/submit`, { answers }),
  getAttempts: (id) => api.get(`/quizzes/${id}/attempts`)
}

// Progress API
export const progressAPI = {
  getAll: (params) => api.get('/progress', { params }),
  getStats: () => api.get('/progress/stats'),
  update: (lessonId, data) => api.put(`/progress/${lessonId}`, data),
  markComplete: (lessonId) => api.post(`/progress/mark-complete/${lessonId}`),
  getLessonProgress: (lessonId) => api.get(`/progress/lesson/${lessonId}`),
  getLeaderboard: (limit) => api.get('/progress/leaderboard', { params: { limit } })
}

// AI API
export const aiAPI = {
  translate: (data) => api.post('/ai/translate', data),
  translateBatch: (texts, sourceLang, targetLang) => 
    api.post('/ai/translate/batch', { texts, source_lang: sourceLang, target_lang: targetLang }),
  tts: (data) => api.post('/ai/tts', data),
  chat: (message, language, context) => 
    api.post('/ai/chat', { message, language, context }),
  getChatHistory: (limit) => api.get('/ai/chat/history', { params: { limit } }),
  getRecommendations: (limit) => api.post('/ai/recommendations', { limit }),
  getNextLesson: () => api.get('/ai/recommendations/next')
}

// Sync API
export const syncAPI = {
  getStatus: () => api.get('/sync/status'),
  push: (changes) => api.post('/sync/push', { changes }),
  pull: (lastSync) => api.get('/sync/pull', { params: { last_sync: lastSync } }),
  getQueue: () => api.get('/sync/queue'),
  retryItem: (itemId) => api.post(`/sync/queue/${itemId}/retry`),
  deleteItem: (itemId) => api.delete(`/sync/queue/${itemId}`)
}

