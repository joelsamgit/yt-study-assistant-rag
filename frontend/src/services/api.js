import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Check backend health
  checkHealth: async () => {
    const response = await apiClient.get('/health');
    return response.data;
  },

  // Process a new YouTube URL
  processVideo: async (url) => {
    const response = await apiClient.post('/process-video', { url });
    return response.data;
  },

  // Send a message/question to the video transcript
  chat: async (videoId, question) => {
    const response = await apiClient.post('/chat', { video_id: videoId, question });
    return response.data;
  },

  // Generate a summary for the video
  summarize: async (videoId) => {
    const response = await apiClient.post('/summarize', { video_id: videoId });
    return response.data;
  },

  // Generate study notes for the video
  getNotes: async (videoId) => {
    const response = await apiClient.post('/notes', { video_id: videoId });
    return response.data;
  },

  // Generate a quiz based on the video context
  getQuiz: async (videoId) => {
    const response = await apiClient.post('/quiz', { video_id: videoId });
    return response.data;
  },

  // Retrieve past processed videos
  getHistory: async () => {
    const response = await apiClient.get('/history');
    return response.data;
  },

  // Clear all history or delete a single cached video
  deleteHistory: async (videoId = null) => {
    const url = videoId ? `/history?video_id=${videoId}` : '/history';
    const response = await apiClient.delete(url);
    return response.data;
  },
};

export default api;
