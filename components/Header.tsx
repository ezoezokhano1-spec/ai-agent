
import React from 'react';
import { ConnectionStatus } from '../types';

interface HeaderProps {
  status: ConnectionStatus;
}

export const Header: React.FC<HeaderProps> = ({ status }) => {
  return (
    <header className="w-full flex items-center justify-between px-4 py-2 bg-slate-900/20 backdrop-blur-md border-b border-white/5 z-20">
      <div className="flex items-center gap-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
          <span className="text-white font-bold text-lg">N</span>
        </div>
        <div>
          <h1 className="text-lg font-medium tracking-wider text-slate-100 uppercase">Nexus AI Core</h1>
          <p className="text-[10px] text-slate-400 tracking-[0.2em] mono uppercase">Central Command Unit</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden sm:flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${status === ConnectionStatus.CONNECTED ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'bg-slate-600'}`}></div>
          <span className="text-[10px] uppercase tracking-widest text-slate-400 mono">Link: {status}</span>
        </div>
        <div className="text-[10px] uppercase tracking-widest text-slate-500 mono border-l border-white/10 pl-6">
          SGNL_STR: 99.8%
        </div>
      </div>
    </header>
  );
};
