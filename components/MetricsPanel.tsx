
import React from 'react';
import { SystemMetrics } from '../types';

interface MetricsPanelProps {
  metrics: SystemMetrics;
}

export const MetricsPanel: React.FC<MetricsPanelProps> = ({ metrics }) => {
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  return (
    <div className="flex flex-col gap-6 p-6 rounded-3xl border border-white/5 bg-slate-950/40 backdrop-blur-3xl mono">
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest">Neural Load</span>
            <span className="text-xs text-cyan-400 font-bold">{metrics.load}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-800/50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-700 ease-out" 
              style={{ width: `${metrics.load}%` }}
            ></div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest">Memory Sync</span>
            <span className="text-xs text-violet-400 font-bold">{metrics.memory}GB</span>
          </div>
          <div className="h-1.5 w-full bg-slate-800/50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all duration-700 ease-out" 
              style={{ width: `${(metrics.memory / 64) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
        <div>
          <p className="text-[7px] text-slate-600 uppercase tracking-widest mb-1">Session_Uptime</p>
          <p className="text-[11px] text-slate-200 font-bold">{formatTime(metrics.uptime)}</p>
        </div>
        <div>
          <p className="text-[7px] text-slate-600 uppercase tracking-widest mb-1">Ping_Latency</p>
          <p className="text-[11px] text-slate-200 font-bold">{metrics.latency}ms</p>
        </div>
      </div>

      <div className="bg-black/60 p-3 rounded-xl text-[8px] text-slate-500 leading-relaxed border border-white/5">
        <div className="animate-pulse flex flex-col gap-1">
          <div className="flex items-center gap-2"><div className="w-1 h-1 bg-cyan-500 rounded-full"></div> &gt; KERNEL_STABLE</div>
          <div className="flex items-center gap-2"><div className="w-1 h-1 bg-violet-500 rounded-full"></div> &gt; SYNCING_VIRTUAL_CORE</div>
          <div className="flex items-center gap-2"><div className="w-1 h-1 bg-slate-500 rounded-full"></div> &gt; OPTIC_LINK_READY</div>
        </div>
      </div>
    </div>
  );
};
