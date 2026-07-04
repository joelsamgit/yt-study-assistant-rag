import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import MarkdownRenderer from './MarkdownRenderer';
import { TypingIndicator } from './LoadingSkeleton';
import { Send, Eraser, Video, ExternalLink, HelpCircle } from 'lucide-react';

const ChatWindow = () => {
  const { activeVideo, activeMessages, sendChatMessage, clearActiveChat, loadingAction } = useApp();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeMessages, loadingAction]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loadingAction === 'chat') return;
    
    sendChatMessage(input.trim());
    setInput('');
  };

  const formatTimestamp = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!activeVideo) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-8 text-center text-slate-500">
        <HelpCircle className="w-16 h-16 text-slate-700 animate-bounce mb-4" />
        <h3 className="text-xl font-semibold text-slate-350 mb-2">No Active Video</h3>
        <p className="max-w-md text-sm text-slate-500">
          Paste a YouTube link on the Home page, or select a previously processed video from the history sidebar to begin learning.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col h-full bg-slate-950/20">
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/40 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <Video className="w-5 h-5 text-brand-400 flex-shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-100 truncate">{activeVideo.title}</h2>
            <p className="text-xs text-slate-500 truncate">Creator: {activeVideo.author_name}</p>
          </div>
        </div>
        
        {activeMessages.length > 0 && (
          <button
            onClick={clearActiveChat}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-400 py-1.5 px-3 rounded-lg hover:bg-rose-500/10 transition-colors"
            title="Wipe conversation logs"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        )}
      </div>

      {/* Messages Board */}
      <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-6">
        {activeMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-400 mb-4 border border-brand-500/20">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h4 className="text-slate-300 font-semibold mb-1">Ask anything about this video</h4>
            <p className="text-xs text-slate-500 max-w-sm">
              The AI answers using only facts retrieved from the transcript. Ask for definitions, outlines, or specific quotes.
            </p>
          </div>
        ) : (
          activeMessages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div key={index} className={`flex ${isUser ? 'justify-end' : 'justify-start'} w-full`}>
                <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] rounded-2xl border p-4 ${
                  isUser
                    ? 'bg-brand-600/15 border-brand-500/20 text-slate-100'
                    : 'bg-slate-900/60 border-slate-800/80 text-slate-200'
                }`}>
                  {/* Speaker & Timestamp */}
                  <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-800/40 text-[10px] text-slate-500">
                    <span className="font-semibold uppercase tracking-wider">
                      {isUser ? 'You' : 'Assistant'}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {/* Body Content */}
                  <MarkdownRenderer content={msg.content} />

                  {/* RAG Sources Clip Block */}
                  {!isUser && msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-850">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                          Source Transcript Chunks
                        </span>
                        {msg.confidence !== undefined && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20">
                            Confidence: {Math.round(msg.confidence * 100)}%
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {msg.sources.map((src, i) => (
                          <a
                            key={i}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950/60 border border-slate-800 hover:border-brand-500/30 hover:bg-brand-500/5 text-xs text-brand-400 hover:text-brand-300 transition-all font-medium"
                            title={`Similarity Score: ${src.score}\n\nClip text: "${src.text}"`}
                          >
                            <span>Clip {i + 1}</span>
                            <span className="text-slate-500 font-mono">({formatTimestamp(src.timestamp)})</span>
                            <ExternalLink className="w-3 h-3 text-slate-500" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        
        {/* Typing indicator inside loop */}
        {loadingAction === 'chat' && (
          <div className="flex justify-start w-full">
            <div className="flex flex-col max-w-[85%] rounded-2xl border p-4 bg-slate-900/60 border-slate-800/80">
              <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-800/40 text-[10px] text-slate-500">
                <span className="font-semibold uppercase tracking-wider">Assistant</span>
              </div>
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Panel */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-slate-800 bg-slate-900/30">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Ask a question about the video's transcript..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loadingAction === 'chat'}
            className="flex-grow px-4 py-3 text-sm rounded-xl glass-input text-slate-100 placeholder-slate-500 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || loadingAction === 'chat'}
            className="p-3 rounded-xl bg-gradient-to-tr from-brand-500 to-brand-accent text-white hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center disabled:opacity-50 disabled:hover:scale-100"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatWindow;
export { ChatWindow };
