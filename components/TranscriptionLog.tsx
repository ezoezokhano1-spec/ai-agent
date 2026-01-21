
import React, { useRef, useEffect } from 'react';
import { TranscriptionEntry } from '../types';

interface TranscriptionLogProps {
  entries: TranscriptionEntry[];
  isThinking: boolean;
}

export const TranscriptionLog: React.FC<TranscriptionLogProps> = ({ entries, isThinking }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, isThinking]);

  return (
    <div className="flex-1 flex flex-col h-full px-4 overflow-hidden">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-10 pr-6 scrollbar-thin scrollbar-thumb-white/5 scroll-smooth py-4"
      >
        {entries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center space-y-6 opacity-40">
            <div className="w-20 h-20 rounded-full border border-cyan-500/20 flex items-center justify-center">
              <div className="w-3 h-3 bg-cyan-400 rounded-full animate-ping"></div>
            </div>
            <p className="text-slate-400 uppercase tracking-[0.5em] text-[10px] mono text-center leading-loose">
              Link Established<br/>Neural Module Awaiting Sequence
            </p>
          </div>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className={`flex flex-col ${entry.role === 'user' ? 'items-end' : 'items-start animate-fade-in'}`}>
              <div className={`flex items-center gap-3 mb-2 px-1 ${entry.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {entry.role === 'core' && (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-white/10">
                    <span className="text-white text-[10px] font-black">N</span>
                  </div>
                )}
                <span className={`text-[10px] uppercase tracking-[0.3em] font-black mono ${entry.role === 'user' ? 'text-cyan-400' : 'text-slate-500'}`}>
                  {entry.role === 'user' ? 'Signal_Input' : 'Core_Output'}
                </span>
                <span className="text-[9px] text-slate-700 mono">
                  [{new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                </span>
              </div>
              <div className={`
                relative max-w-[90%] md:max-w-[75%] leading-relaxed text-[15px]
                ${entry.role === 'user' 
                  ? 'text-cyan-50 bg-cyan-500/5 px-5 py-4 rounded-3xl rounded-tr-none border border-cyan-500/10 shadow-[0_10px_30px_-10px_rgba(34,211,238,0.1)]' 
                  : 'text-slate-200 px-1 py-1 font-light tracking-wide'}
              `}>
                {entry.text}
              </div>
            </div>
          ))
        )}
        
        {isThinking && (
          <div className="flex flex-col items-start animate-pulse">
            <div className="flex items-center gap-3 mb-2 px-1">
               <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center border border-white/5">
                  <div className="w-2 h-2 bg-cyan-500 rounded-full animate-ping"></div>
               </div>
               <span className="text-[10px] uppercase tracking-[0.3em] text-slate-600 mono font-black">Core_Processing</span>
            </div>
            <div className="h-2 w-48 bg-slate-800/40 rounded-full ml-10"></div>
          </div>
        )}
      </div>
    </div>
  );
};
