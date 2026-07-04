import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Play, Sparkles, Youtube, Search, CheckCircle, Cpu, BookOpen, GraduationCap } from 'lucide-react';

const Home = () => {
  const { processVideo, loading } = useApp();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleProcess = async (e) => {
    e.preventDefault();
    setError('');
    
    // Quick validation
    if (!url.trim()) {
      setError('Please paste a YouTube link.');
      return;
    }
    
    const youtubeRegex = /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/;
    if (!youtubeRegex.test(url.trim())) {
      setError('Please enter a valid YouTube URL (e.g., https://www.youtube.com/watch?v=...).');
      return;
    }

    try {
      const data = await processVideo(url.trim());
      // Navigate to chat/workspace page upon successful process
      navigate('/chat');
    } catch (err) {
      setError(err.message || 'Failed to process video. Please check the link and try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 md:px-8 py-12 space-y-16">
      
      {/* Hero Section */}
      <div className="text-center max-w-4xl space-y-6 mt-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold animate-pulse-slow">
          <Sparkles className="w-3.5 h-3.5" />
          Production-Ready AI Assistant
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
          Supercharge Your Learning with{' '}
          <span className="gradient-text">Interactive YouTube RAG</span>
        </h1>
        <p className="text-base md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Paste any YouTube URL to extract transcripts, build a semantic vector database, and chat directly with video contents. Zero hallucinations.
        </p>
      </div>

      {/* Input URL Box */}
      <div className="w-full max-w-2xl glass-panel rounded-3xl p-6 md:p-8 shadow-2xl relative">
        <div className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
          <Youtube className="w-3 h-3 text-red-500 fill-current" />
          Link Collector
        </div>

        <form onSubmit={handleProcess} className="space-y-4">
          <div className="relative">
            <Youtube className="absolute left-4 top-4 h-6 w-6 text-slate-500" />
            <input
              type="text"
              placeholder="Paste YouTube Video Link here... (e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
              className="w-full pl-12 pr-4 py-4 rounded-xl glass-input text-slate-100 placeholder-slate-500 focus:outline-none disabled:opacity-50 text-sm"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-400 font-medium px-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl gradient-glow-btn text-white font-bold tracking-wide hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-500/20 disabled:opacity-60 disabled:hover:scale-100"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing video transcripts & indexing embeddings...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                Analyze & Start Learning
              </>
            )}
          </button>
        </form>
      </div>

      {/* Features Grid */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-4 hover:border-indigo-500/30 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform border border-indigo-500/20">
            <Cpu className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100">Contextual RAG Chat</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Interact with video material through a ChatGPT-style interface. AI matches questions against exact timestamps.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-4 hover:border-violet-500/30 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 group-hover:scale-105 transition-transform border border-violet-500/20">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100">Smart Summaries & Notes</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Extract high-level summaries and formatted study notes automatically. Highlights key toolchains, definitions, and stats.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-4 hover:border-pink-500/30 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-400 group-hover:scale-105 transition-transform border border-pink-500/20">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100">Comprehension Assessment</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Test your understanding. Generates quizzes containing multiple-choice and conceptual queries derived from captions.
          </p>
        </div>
      </div>

      {/* RAG pipeline explanation */}
      <div className="w-full max-w-4xl text-center border-t border-slate-900 pt-12 space-y-4">
        <h3 className="text-xl font-bold text-slate-200">How the pipeline works</h3>
        <div className="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-4 text-xs font-mono text-slate-500 uppercase tracking-widest py-4">
          <span>YouTube URL</span>
          <span className="hidden md:inline">→</span>
          <span className="text-brand-400">Transcript extraction</span>
          <span className="hidden md:inline">→</span>
          <span>Recursive Chunker</span>
          <span className="hidden md:inline">→</span>
          <span className="text-brand-accent">FAISS Vector Database</span>
          <span className="hidden md:inline">→</span>
          <span>Flan-T5 LLM QA</span>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full text-center text-slate-600 text-xs py-6 border-t border-slate-900">
        © {new Date().getFullYear()} AI YouTube Learning Assistant. All Rights Reserved. Built with FastAPI, LangChain & Vite.
      </footer>

    </div>
  );
};

export default Home;
export { Home };
