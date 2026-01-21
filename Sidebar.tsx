
import React from 'react';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, children }) => {
  return (
    <aside className={`
      relative h-full bg-[#030712]/60 backdrop-blur-2xl border-r border-white/5 
      transition-all duration-500 ease-in-out z-40 flex flex-col
      ${isOpen ? 'w-80 translate-x-0' : 'w-0 -translate-x-full'}
    `}>
      <div className={`w-80 h-full p-6 flex flex-col overflow-hidden ${!isOpen && 'invisible'}`}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex flex-col">
            <h3 className="text-xs uppercase tracking-[0.3em] text-cyan-500 mono font-bold">System Manifest</h3>
            <span className="text-[8px] text-slate-600 mono uppercase tracking-widest mt-1">Directory: /CORE/ARCHIVE</span>
          </div>
          <div className="flex gap-1.5">
             <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/50"></div>
             <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/20"></div>
          </div>
        </div>
        
        {/* Children includes Metrics and History Archive */}
        {children}

        <div className="mt-auto pt-6 space-y-4 border-t border-white/5">
          <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/10 group hover:border-cyan-500/30 transition-all">
            <p className="text-[10px] text-cyan-400 uppercase tracking-widest mb-2 font-bold flex justify-between items-center">
              <span>Security_Shield</span>
              <span className="text-[8px] text-cyan-800 animate-pulse font-normal">v4.5</span>
            </p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.4)]"></div>
              <span className="text-[9px] mono text-slate-400">ENCRYPTION_LAYER_ACTIVE</span>
            </div>
          </div>
          <button 
            onClick={onToggle}
            className="w-full py-3 text-[9px] uppercase tracking-[0.3em] text-slate-500 hover:text-slate-300 transition-colors mono border border-white/5 rounded-lg bg-white/2"
          >
            [ DISCONNECT_MANIFEST ]
          </button>
        </div>
      </div>

      {!isOpen && (
        <button 
          onClick={onToggle}
          className="absolute -right-12 top-1/2 -translate-y-1/2 bg-slate-900/60 backdrop-blur-md border border-white/5 p-4 rounded-r-2xl text-cyan-500 hover:text-cyan-400 transition-all shadow-2xl z-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      )}
    </aside>
  );
};
