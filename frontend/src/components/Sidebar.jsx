import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, Search, Video, ChevronLeft, ChevronRight } from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { history, activeVideo, selectVideo, deleteVideo, clearHistory } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHistory = history.filter(video => 
    video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    video.author_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`fixed inset-y-16 left-0 z-40 w-80 border-r border-slate-800 bg-slate-900/90 backdrop-blur-md transition-transform duration-300 md:static md:translate-x-0 ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    } flex flex-col`}>
      {/* Search Header */}
      <div className="p-4 border-b border-slate-800">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search active videos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg glass-input text-slate-100 placeholder-slate-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Video List */}
      <div className="flex-grow overflow-y-auto p-3 space-y-2">
        <h3 className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Processed Videos ({history.length})
        </h3>
        
        {filteredHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <Video className="w-10 h-10 text-slate-700 mb-2" />
            <p className="text-sm text-slate-500">
              {searchTerm ? 'No matching videos.' : 'No videos processed yet. Go to Home to paste a link.'}
            </p>
          </div>
        ) : (
          filteredHistory.map((video) => {
            const isActive = activeVideo?.video_id === video.video_id;
            return (
              <div
                key={video.video_id}
                className={`group flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-brand-500/10 border-brand-500/30 text-slate-100 shadow-lg shadow-brand-500/5'
                    : 'bg-slate-800/30 border-transparent hover:bg-slate-800/70 hover:border-slate-700 text-slate-400'
                }`}
                onClick={() => {
                  selectVideo(video);
                  // Close sidebar on mobile after selecting
                  if (window.innerWidth < 768) toggleSidebar();
                }}
              >
                <div className="flex items-center gap-3 min-w-0 flex-grow">
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="w-16 h-10 rounded-lg object-cover bg-slate-800 flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className={`text-sm font-medium truncate ${isActive ? 'text-brand-300' : 'text-slate-200'}`}>
                      {video.title}
                    </h4>
                    <p className="text-xs text-slate-500 truncate">{video.author_name}</p>
                  </div>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteVideo(video.video_id);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors ml-1 opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Remove video from history"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Settings */}
      {history.length > 0 && (
        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to clear your entire chat history and video cache?')) {
                clearHistory();
              }
            }}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-slate-800 text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Workspace Data
          </button>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
