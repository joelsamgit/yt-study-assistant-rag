import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Video, Trash2, Calendar, User, ExternalLink, Play } from 'lucide-react';

const History = () => {
  const { history, selectVideo, deleteVideo, clearHistory } = useApp();
  const navigate = useNavigate();

  const handleSelectVideo = (video) => {
    selectVideo(video);
    navigate('/chat');
  };

  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Recently';
    }
  };

  return (
    <div className="min-h-screen px-4 md:px-8 py-12 max-w-6xl mx-auto space-y-8">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100">Learning History</h1>
          <p className="text-sm text-slate-500 mt-1">Review, load, or delete previously processed YouTube video contexts.</p>
        </div>
        {history.length > 0 && (
          <button
            onClick={() => {
              if (window.confirm('Wipe all cached video index files and transcripts?')) {
                clearHistory();
              }
            }}
            className="flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl border border-slate-800 text-xs font-semibold text-slate-400 hover:text-rose-450 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Wipe Cache & History
          </button>
        )}
      </div>

      {/* Grid of Videos */}
      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center glass-panel rounded-3xl border border-slate-850 p-8">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600 mb-4 animate-pulse-slow">
            <Video className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-300 mb-1">No Processed Videos</h3>
          <p className="text-xs text-slate-500 max-w-xs mb-6">
            You haven't processed any video links yet. Head to the homepage to analyze your first YouTube video!
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-gradient-to-tr from-brand-500 to-brand-accent text-white hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-lg shadow-brand-500/10"
          >
            Start Analyzing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {history.map((video) => (
            <div
              key={video.video_id}
              onClick={() => handleSelectVideo(video)}
              className="group flex flex-col bg-slate-900/30 border border-slate-850 rounded-2xl overflow-hidden hover:border-brand-500/30 hover:bg-slate-900/50 hover:shadow-xl hover:shadow-brand-500/5 transition-all cursor-pointer relative"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video bg-slate-950 overflow-hidden">
                <img
                  src={video.thumbnail_url}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/0 transition-colors" />
                <div className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all shadow-lg shadow-brand-500/20">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </div>
              </div>

              {/* Card Meta Content */}
              <div className="p-4 flex-grow flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h4 className="text-sm font-bold text-slate-100 line-clamp-2 leading-snug group-hover:text-brand-300 transition-colors">
                    {video.title}
                  </h4>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <User className="w-3.5 h-3.5" />
                    <span className="truncate">{video.author_name}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-900 text-[10px] text-slate-550 font-medium">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(video.processed_at)}</span>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`Delete cached data for: "${video.title}"?`)) {
                        deleteVideo(video.video_id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Remove from history"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
export { History };
