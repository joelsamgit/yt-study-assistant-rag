import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const Toast = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const { message, type } = toast;

  const styles = {
    success: {
      bg: 'bg-emerald-950/90',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />
    },
    error: {
      bg: 'bg-rose-950/90',
      border: 'border-rose-500/30',
      text: 'text-rose-400',
      icon: <AlertTriangle className="w-5 h-5 text-rose-400" />
    },
    info: {
      bg: 'bg-indigo-950/90',
      border: 'border-indigo-500/30',
      text: 'text-indigo-400',
      icon: <Info className="w-5 h-5 text-indigo-400" />
    }
  };

  const currentStyle = styles[type] || styles.info;

  return (
    <div className="fixed bottom-5 right-5 z-[9999] max-w-sm animate-slide-in">
      <div className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-2xl ${currentStyle.bg} ${currentStyle.border} ${currentStyle.text}`}>
        <div className="flex-shrink-0 mt-0.5">
          {currentStyle.icon}
        </div>
        <div className="flex-grow">
          <p className="text-sm font-medium text-slate-200 leading-relaxed">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default Toast;
