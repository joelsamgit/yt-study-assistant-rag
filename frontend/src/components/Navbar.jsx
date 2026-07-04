import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Play, Cpu, History as HistoryIcon, Info, Home as HomeIcon } from 'lucide-react';

const Navbar = () => {
  const { activeVideo } = useApp();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive(path)
        ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
    }`;

  return (
    <nav className="fixed top-0 left-0 w-full h-16 z-50 glass-panel border-b border-slate-800 px-4 md:px-8 flex items-center justify-between">
      {/* Logo & Brand */}
      <Link to="/" className="flex items-center gap-2 group">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-brand-500 to-brand-accent flex items-center justify-center text-white shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform">
          <Play className="w-5 h-5 fill-current" />
        </div>
        <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
          YT Learn <span className="text-brand-400">AI</span>
        </span>
      </Link>

      {/* Connection Indicator */}
      {activeVideo && (
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium max-w-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="truncate">Loaded: {activeVideo.title}</span>
        </div>
      )}

      {/* Nav Links */}
      <div className="flex items-center gap-2 md:gap-4">
        <Link to="/" className={linkClass('/')}>
          <HomeIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Home</span>
        </Link>
        
        <Link to="/chat" className={linkClass('/chat')}>
          <Cpu className="w-4 h-4" />
          <span className="hidden sm:inline">Workspace</span>
        </Link>
        
        <Link to="/history" className={linkClass('/history')}>
          <HistoryIcon className="w-4 h-4" />
          <span className="hidden sm:inline">History</span>
        </Link>
        
        <Link to="/about" className={linkClass('/about')}>
          <Info className="w-4 h-4" />
          <span className="hidden sm:inline">About</span>
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
