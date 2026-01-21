
import React from 'react';
import { ConnectionStatus } from '../types';

interface ControlsProps {
  status: ConnectionStatus;
  onStart: (useVideo?: boolean) => void;
  onStop: () => void;
  isMicOn: boolean;
  isCamOn: boolean;
}

export const Controls: React.FC<ControlsProps> = ({ status, onStart, onStop, isMicOn, isCamOn }) => {
  const isDisconnected = status === ConnectionStatus.DISCONNECTED || status === ConnectionStatus.ERROR;
  const isConnecting = status === ConnectionStatus.CONNECTING;

  return (
    <div className="flex items-center gap-6 glass-panel px-10 py-6 rounded-full z-40 transition-all hover:scale-105">
      {isDisconnected ? (
        <div className="flex items-center gap-6">
          <button
            onClick={() => onStart(false)}
            disabled={isConnecting}
            className={`
              relative flex items-center gap-4 px-10 h-16 rounded-3xl transition-all duration-500
              ${isConnecting ? 'bg-slate-800/50' : 'bg-white text-black hover:bg-cyan-400 hover:shadow-[0_0_30px_rgba(34,211,238,0.3)]'}
            `}
          >
            {isConnecting ? (
              <>
                <div className="w-5 h-5 border-2 border-slate-700 border-t-cyan-500 rounded-full animate-spin"></div>
                <span className="text-[11px] uppercase tracking-[0.2em] mono font-bold">Syncing...</span>
              </>
            ) : (
              <>
                <span className="text-[11px] uppercase tracking-[0.3em] font-black mono">Init_Node</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                </svg>
              </>
            )}
          </button>

          <button
            onClick={() => onStart(true)}
            disabled={isConnecting}
            className="flex items-center justify-center w-16 h-16 rounded-3xl border border-white/10 bg-white/5 text-cyan-400 hover:bg-white/10 transition-all hover:border-cyan-500/40"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
            </svg>
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-10">
          <button
            onClick={onStop}
            className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-red-600/10 border border-red-500/30 text-red-500 hover:bg-red-600 hover:text-white transition-all shadow-xl shadow-red-500/10 active:scale-90"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path><line x1="12" y1="2" x2="12" y2="12"></line>
            </svg>
          </button>

          <div className="h-12 w-[1px] bg-white/10"></div>

          <div className="flex items-center gap-6">
             <div className="text-right">
                <p className={`text-[10px] uppercase tracking-widest mono font-black ${isMicOn ? 'text-cyan-400' : 'text-slate-600'}`}>
                  {isMicOn ? 'SGNL_ACTIVE' : 'SGNL_MUTED'}
                </p>
                <p className="text-[8px] text-slate-500 uppercase mono tracking-[0.2em]">{isCamOn ? 'Vision_Ready' : 'Audio_Only'}</p>
             </div>
             <div className="relative">
                <div className={`absolute inset-0 rounded-full animate-ping opacity-20 bg-cyan-400 ${!isMicOn && 'hidden'}`}></div>
                <div className={`w-14 h-14 rounded-full border border-white/10 flex items-center justify-center transition-all ${isMicOn ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/30 scale-110' : 'bg-slate-900 text-slate-600'}`}>
                   {isCamOn ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle>
                      </svg>
                   ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                   )}
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
