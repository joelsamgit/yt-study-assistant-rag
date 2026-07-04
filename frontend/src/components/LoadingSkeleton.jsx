import React from 'react';

export const TextSkeleton = ({ lines = 3 }) => {
  return (
    <div className="space-y-2.5 animate-pulse w-full">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-slate-800 rounded-md"
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        ></div>
      ))}
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-4 animate-pulse w-full">
      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-xl bg-slate-800 flex-shrink-0"></div>
        <div className="space-y-2 flex-grow">
          <div className="h-4 bg-slate-800 rounded-md w-1/3"></div>
          <div className="h-3 bg-slate-800 rounded-md w-1/4"></div>
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3.5 bg-slate-800 rounded-md w-full"></div>
        <div className="h-3.5 bg-slate-800 rounded-md w-full"></div>
        <div className="h-3.5 bg-slate-800 rounded-md w-4/5"></div>
      </div>
    </div>
  );
};

export const TypingIndicator = () => {
  return (
    <div className="flex items-center gap-1 px-3 py-2 rounded-2xl bg-slate-900 border border-slate-800 w-fit">
      <span className="dot w-1.5 h-1.5 bg-brand-400 rounded-full"></span>
      <span className="dot w-1.5 h-1.5 bg-brand-400 rounded-full"></span>
      <span className="dot w-1.5 h-1.5 bg-brand-400 rounded-full"></span>
    </div>
  );
};
