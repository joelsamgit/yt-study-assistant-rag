import React from 'react';
import { useApp } from '../context/AppContext';
import MarkdownRenderer from './MarkdownRenderer';
import { TextSkeleton } from './LoadingSkeleton';
import { HelpCircle, Sparkles } from 'lucide-react';

const QuizTab = () => {
  const { activeVideo, quizzes, triggerQuiz, loadingAction } = useApp();

  if (!activeVideo) return null;

  const videoId = activeVideo.video_id;
  const quizContent = quizzes[videoId];
  const isLoading = loadingAction === 'quiz';

  const handleGenerate = async () => {
    await triggerQuiz();
  };

  return (
    <div className="p-4 space-y-4 h-full flex flex-col">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
        <HelpCircle className="w-5 h-5 text-brand-400" />
        <h3 className="text-sm font-semibold text-slate-200">Assessment Quiz</h3>
      </div>

      <div className="flex-grow overflow-y-auto pr-1">
        {isLoading ? (
          <div className="space-y-4 py-4">
            <TextSkeleton lines={8} />
          </div>
        ) : quizContent ? (
          <div className="py-2">
            <MarkdownRenderer content={quizContent} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <HelpCircle className="w-12 h-12 text-slate-700 animate-pulse mb-4" />
            <h4 className="text-slate-350 font-semibold mb-1 text-sm">Test Your Knowledge</h4>
            <p className="text-xs text-slate-500 max-w-xs mb-6">
              Create an AI-generated quiz with multiple-choice and short answer questions directly derived from the transcript.
            </p>
            <button
              onClick={handleGenerate}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-tr from-brand-500 to-brand-accent text-white hover:scale-[1.02] active:scale-[0.98] transition-transform flex items-center gap-1.5 shadow-lg shadow-brand-500/10"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Generate Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizTab;
