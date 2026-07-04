import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import SummaryTab from '../components/SummaryTab';
import NotesTab from '../components/NotesTab';
import QuizTab from '../components/QuizTab';
import { Menu, X, FileText, BookOpen, HelpCircle, Film, ExternalLink } from 'lucide-react';

const Chat = () => {
  const { activeVideo } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('summary'); // 'summary', 'notes', 'quiz', 'info'

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const tabs = [
    { id: 'summary', label: 'Summary', icon: <FileText className="w-4 h-4" /> },
    { id: 'notes', label: 'Study Notes', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'quiz', label: 'Quiz', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'info', label: 'Video Info', icon: <Film className="w-4 h-4" /> },
  ];

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden relative bg-slate-950">
      
      {/* Sidebar Trigger (Mobile Only) */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed bottom-6 left-6 z-50 p-3 rounded-full bg-brand-500 text-white shadow-xl shadow-brand-500/20 hover:scale-105 active:scale-95 transition-transform"
        title="Toggle history sidebar"
      >
        {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar Component */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main Workspace Frame */}
      <div className="flex-grow flex flex-col md:flex-row min-w-0">
        
        {/* Left Column: Chat Q&A */}
        <div className="flex-grow flex flex-col min-w-0 border-r border-slate-900 h-full">
          <ChatWindow />
        </div>

        {/* Right Column: AI Tabs & Metadata Panel */}
        {activeVideo ? (
          <div className="w-full md:w-[420px] xl:w-[480px] flex flex-col h-full bg-slate-900/10 flex-shrink-0">
            {/* Tab Headers */}
            <div className="flex border-b border-slate-800 bg-slate-950/40 p-2 gap-1 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === tab.id
                      ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20'
                      : 'text-slate-500 hover:text-slate-350 hover:bg-slate-900/50 border border-transparent'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Body Contents */}
            <div className="flex-grow overflow-hidden bg-slate-950/20">
              {activeTab === 'summary' && <SummaryTab />}
              {activeTab === 'notes' && <NotesTab />}
              {activeTab === 'quiz' && <QuizTab />}
              {activeTab === 'info' && (
                <div className="p-5 space-y-5 h-full overflow-y-auto">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                    <Film className="w-5 h-5 text-brand-400" />
                    <h3 className="text-sm font-semibold text-slate-200">Video Metadata</h3>
                  </div>

                  <div className="space-y-4">
                    <img
                      src={activeVideo.thumbnail_url}
                      alt={activeVideo.title}
                      className="w-full h-48 rounded-xl object-cover border border-slate-800 bg-slate-900"
                    />
                    <div className="space-y-2">
                      <h4 className="text-sm font-bold text-slate-100 leading-snug">
                        {activeVideo.title}
                      </h4>
                      <p className="text-xs text-slate-400">
                        Creator: <span className="text-slate-300 font-medium">{activeVideo.author_name}</span>
                      </p>
                    </div>

                    <a
                      href={activeVideo.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:border-brand-500/30 hover:bg-brand-500/5 transition-all"
                    >
                      View on YouTube
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="hidden md:flex w-[420px] items-center justify-center text-center text-slate-650 bg-slate-950 border-l border-slate-900">
            <span className="text-xs font-medium tracking-wide uppercase">Select a video to view tabs</span>
          </div>
        )}

      </div>
    </div>
  );
};

export default Chat;
export { Chat };
