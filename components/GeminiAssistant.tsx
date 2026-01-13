
import React, { useState } from 'react';
import { getDailyInsights } from '../services/geminiService';
import { Task, Project, GeminiResponse } from '../types';

interface GeminiAssistantProps {
  tasks: Task[];
  projects: Project[];
}

const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ tasks, projects }) => {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<GeminiResponse | null>(null);

  const fetchInsights = async () => {
    setLoading(true);
    const data = await getDailyInsights(tasks, projects);
    setInsights(data);
    setLoading(false);
  };

  return (
    <div className="bg-indigo-900 text-indigo-100 rounded-xl p-6 shadow-xl mb-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-10">
        <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2L14.5 9H22L16 14L18.5 21L12 17L5.5 21L8 14L2 9H9.5L12 2Z" />
        </svg>
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500 p-2 rounded-lg">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold">Daily Insight Assistant</h2>
              <p className="text-xs text-indigo-300">AI analysis of your manufacturing engineering floor</p>
            </div>
          </div>
          <button 
            onClick={fetchInsights}
            disabled={loading}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${loading ? 'bg-indigo-800' : 'bg-white text-indigo-900 hover:bg-indigo-50'}`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-900 rounded-full animate-spin"></div>
                Analyzing...
              </>
            ) : (
              <>Generate Insights</>
            )}
          </button>
        </div>

        {insights ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-4">
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider mb-2 text-indigo-300">Executive Summary</h3>
              <p className="text-sm leading-relaxed">{insights.summary}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider mb-2 text-indigo-300">Risk Assessment</h3>
              <p className="text-sm leading-relaxed">{insights.riskAssessment}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider mb-2 text-indigo-300">Suggested Focus</h3>
              <ul className="text-sm space-y-2">
                {insights.suggestedActions.map((action, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-indigo-400 font-bold">•</span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="text-sm text-indigo-300 py-4 italic">
            Click "Generate Insights" to let Gemini analyze your task health, identify risks, and suggest process improvements for today's standup.
          </div>
        )}
      </div>
    </div>
  );
};

export default GeminiAssistant;
