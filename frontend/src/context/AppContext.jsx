import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [history, setHistory] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState(null); // 'summary', 'notes', 'quiz', 'chat'
  
  // Local storage caches for persistent session state per video
  const [chatHistories, setChatHistories] = useState(() => {
    const saved = localStorage.getItem('yt_assistant_chats');
    return saved ? JSON.parse(saved) : {};
  });

  const [cachedContent, setCachedContent] = useState(() => {
    const saved = localStorage.getItem('yt_assistant_content');
    return saved ? JSON.parse(saved) : { summaries: {}, notes: {}, quizzes: {} };
  });

  // Custom Toast State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem('yt_assistant_chats', JSON.stringify(chatHistories));
  }, [chatHistories]);

  useEffect(() => {
    localStorage.setItem('yt_assistant_content', JSON.stringify(cachedContent));
  }, [cachedContent]);

  // Load history from FastAPI server
  const loadHistory = async () => {
    try {
      const list = await api.getHistory();
      setHistory(list);
    } catch (err) {
      showToast('Failed to load video history from server.', 'error');
    }
  };

  // Run on mount
  useEffect(() => {
    loadHistory();
  }, []);

  // Process a new URL
  const processVideo = async (url) => {
    setLoading(true);
    try {
      showToast('Processing video transcript and building vector store. This may take up to a minute...', 'info');
      const videoData = await api.processVideo(url);
      
      // Update local history
      await loadHistory();
      setActiveVideo(videoData);
      showToast('Video processed successfully!', 'success');
      return videoData;
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'An error occurred while processing the video.';
      showToast(errMsg, 'error');
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Select an active video (resumes context)
  const selectVideo = (video) => {
    setActiveVideo(video);
  };

  // Get chat messages for active video
  const activeMessages = activeVideo ? (chatHistories[activeVideo.video_id] || []) : [];

  // Add message to chat history
  const addMessage = (videoId, message) => {
    setChatHistories(prev => ({
      ...prev,
      [videoId]: [...(prev[videoId] || []), message]
    }));
  };

  // Clear chat logs for active video
  const clearActiveChat = () => {
    if (!activeVideo) return;
    setChatHistories(prev => ({
      ...prev,
      [activeVideo.video_id]: []
    }));
    showToast('Chat history cleared.', 'info');
  };

  // Send message to chatbot
  const sendChatMessage = async (text) => {
    if (!activeVideo) return;
    const videoId = activeVideo.video_id;
    
    // User message
    const userMsg = {
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    // Add user message immediately
    setChatHistories(prev => ({
      ...prev,
      [videoId]: [...(prev[videoId] || []), userMsg]
    }));

    setLoadingAction('chat');

    try {
      const response = await api.chat(videoId, text);
      
      const aiMsg = {
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        confidence: response.confidence,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      addMessage(videoId, aiMsg);
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to get a response from the AI.';
      showToast(errMsg, 'error');
      
      const errorMsg = {
        role: 'assistant',
        content: `Error: ${errMsg}`,
        isError: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      addMessage(videoId, errorMsg);
    } finally {
      setLoadingAction(null);
    }
  };

  // AI Pipeline triggers (Summary, Notes, Quiz)
  const triggerSummary = async () => {
    if (!activeVideo) return;
    const videoId = activeVideo.video_id;
    
    if (cachedContent.summaries[videoId]) {
      return cachedContent.summaries[videoId];
    }
    
    setLoadingAction('summary');
    try {
      const res = await api.summarize(videoId);
      setCachedContent(prev => ({
        ...prev,
        summaries: { ...prev.summaries, [videoId]: res.content }
      }));
      return res.content;
    } catch (err) {
      showToast('Failed to generate summary.', 'error');
    } finally {
      setLoadingAction(null);
    }
  };

  const triggerNotes = async () => {
    if (!activeVideo) return;
    const videoId = activeVideo.video_id;
    
    if (cachedContent.notes[videoId]) {
      return cachedContent.notes[videoId];
    }
    
    setLoadingAction('notes');
    try {
      const res = await api.getNotes(videoId);
      setCachedContent(prev => ({
        ...prev,
        notes: { ...prev.notes, [videoId]: res.content }
      }));
      return res.content;
    } catch (err) {
      showToast('Failed to generate study notes.', 'error');
    } finally {
      setLoadingAction(null);
    }
  };

  const triggerQuiz = async () => {
    if (!activeVideo) return;
    const videoId = activeVideo.video_id;
    
    if (cachedContent.quizzes[videoId]) {
      return cachedContent.quizzes[videoId];
    }
    
    setLoadingAction('quiz');
    try {
      const res = await api.getQuiz(videoId);
      setCachedContent(prev => ({
        ...prev,
        quizzes: { ...prev.quizzes, [videoId]: res.content }
      }));
      return res.content;
    } catch (err) {
      showToast('Failed to generate quiz.', 'error');
    } finally {
      setLoadingAction(null);
    }
  };

  // Delete a single video from cache
  const deleteVideo = async (videoId) => {
    try {
      await api.deleteHistory(videoId);
      
      // Clean local cache states
      setHistory(prev => prev.filter(v => v.video_id !== videoId));
      
      setChatHistories(prev => {
        const copy = { ...prev };
        delete copy[videoId];
        return copy;
      });
      
      setCachedContent(prev => {
        const summaries = { ...prev.summaries };
        const notes = { ...prev.notes };
        const quizzes = { ...prev.quizzes };
        delete summaries[videoId];
        delete notes[videoId];
        delete quizzes[videoId];
        return { summaries, notes, quizzes };
      });
      
      if (activeVideo?.video_id === videoId) {
        setActiveVideo(null);
      }
      
      showToast('Video data successfully deleted.', 'success');
    } catch (err) {
      showToast('Failed to delete video.', 'error');
    }
  };

  // Clear all history
  const clearHistory = async () => {
    try {
      await api.deleteHistory();
      setHistory([]);
      setActiveVideo(null);
      setChatHistories({});
      setCachedContent({ summaries: {}, notes: {}, quizzes: {} });
      showToast('All cache and history cleared.', 'success');
    } catch (err) {
      showToast('Failed to clear history.', 'error');
    }
  };

  return (
    <AppContext.Provider value={{
      history,
      activeVideo,
      activeMessages,
      loading,
      loadingAction,
      toast,
      showToast,
      processVideo,
      selectVideo,
      clearActiveChat,
      sendChatMessage,
      triggerSummary,
      triggerNotes,
      triggerQuiz,
      deleteVideo,
      clearHistory,
      summaries: cachedContent.summaries,
      notes: cachedContent.notes,
      quizzes: cachedContent.quizzes,
    }}>
      {children}
    </AppContext.Provider>
  );
};
