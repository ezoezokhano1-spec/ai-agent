
import React from 'react';

interface AICoreProps {
  isThinking: boolean;
  isConnected: boolean;
  isListening: boolean;
}

export const AICore: React.FC<AICoreProps> = ({ isThinking, isConnected, isListening }) => {
  return (
    <div className="relative w-96 h-96 flex items-center justify-center">
      {/* Volumetric Radiance */}
      <div className={`
        absolute inset-0 rounded-full blur-[140px] opacity-10 transition-all duration-[3000ms]
        ${isConnected ? 'bg-cyan-500 scale-125' : 'bg-slate-900 scale-90'}
      `}></div>
      <div className={`
        absolute inset-0 rounded-full blur-[60px] opacity-5 transition-all duration-[1500ms]
        ${isThinking ? 'bg-violet-400 scale-150 animate-pulse' : ''}
      `}></div>

      {/* Main Core Architecture */}
      <div className={`
        relative w-72 h-72 rounded-full flex items-center justify-center 
        transition-all duration-1000 transform
        ${isConnected ? 'scale-100 rotate-0' : 'scale-85 opacity-20'}
      `}>
        {/* Particle Containment Field */}
        <div className={`
          relative w-72 h-72 rounded-full overflow-hidden border border-white/10
          flex items-center justify-center bg-[#010101]
          shadow-[inset_0_0_80px_rgba(34,211,238,0.1)]
          transition-all duration-1000
          ${isThinking ? 'border-cyan-400/40 shadow-[inset_0_0_120px_rgba(139,92,246,0.2)]' : ''}
        `}>
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
              <filter id="core-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="1" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <linearGradient id="nucleus-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.3" />
              </linearGradient>
            </defs>

            {/* Background Grid Micro-Structure */}
            <g opacity="0.1">
               <circle cx="50" cy="50" r="48" fill="none" stroke="white" strokeWidth="0.05" />
               <circle cx="50" cy="50" r="40" fill="none" stroke="white" strokeWidth="0.05" />
               <circle cx="50" cy="50" r="32" fill="none" stroke="white" strokeWidth="0.05" />
               <line x1="50" y1="2" x2="50" y2="98" stroke="white" strokeWidth="0.05" />
               <line x1="2" y1="50" x2="98" y2="50" stroke="white" strokeWidth="0.05" />
            </g>

            {/* Active Particle Intelligence */}
            <g filter="url(#core-glow)">
               {isConnected ? (
                 <>
                   {/* Primary Shell - Dense Particles */}
                   <circle cx="50" cy="50" r="44" fill="none" stroke="#22d3ee" strokeWidth="0.8" strokeDasharray="0.5 8" opacity="0.6">
                      <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="20s" repeatCount="indefinite" />
                   </circle>
                   
                   {/* Middle Orbit - Fast Accents */}
                   <circle cx="50" cy="50" r="38" fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="1 15" opacity="0.8">
                      <animateTransform attributeName="transform" type="rotate" from="360 50 50" to="0 50 50" dur="12s" repeatCount="indefinite" />
                   </circle>
                   
                   {/* Inner Sync - Reactive to State */}
                   <circle cx="50" cy="50" r="30" fill="none" stroke="#22d3ee" strokeWidth="0.4" strokeDasharray="10 20" opacity="0.4">
                      <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="4s" repeatCount="indefinite" />
                   </circle>

                   {/* Central Nucleus */}
                   <circle cx="50" cy="50" r="14" fill="url(#nucleus-grad)" fillOpacity="0.95">
                      <animate attributeName="r" values="13;15;13" dur="1.2s" repeatCount="indefinite" />
                   </circle>
                   
                   {/* Thinking / Processing Effect */}
                   {isThinking && (
                     <circle cx="50" cy="50" r="18" fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="4 4">
                        <animate attributeName="stroke-dashoffset" from="0" to="40" dur="1s" repeatCount="indefinite" />
                        <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="2s" repeatCount="indefinite" />
                     </circle>
                   )}

                   {/* Audio Frequency Visualization (Simulated) */}
                   {isListening && (
                     <g>
                        <circle cx="50" cy="50" r="22" fill="none" stroke="#fff" strokeWidth="0.1" opacity="0.3">
                           <animate attributeName="r" values="20;35;20" dur="0.6s" repeatCount="indefinite" />
                           <animate attributeName="opacity" values="0.3;0;0.3" dur="0.6s" repeatCount="indefinite" />
                        </circle>
                        <circle cx="50" cy="50" r="22" fill="none" stroke="#22d3ee" strokeWidth="0.1" opacity="0.3">
                           <animate attributeName="r" values="20;40;20" dur="0.9s" repeatCount="indefinite" />
                           <animate attributeName="opacity" values="0.3;0;0.3" dur="0.9s" repeatCount="indefinite" />
                        </circle>
                     </g>
                   )}
                 </>
               ) : (
                 <circle cx="50" cy="50" r="8" fill="rgba(255,255,255,0.05)" />
               )}
            </g>
          </svg>

          {/* Liquid Noise Overlays */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.25] pointer-events-none mix-blend-screen"></div>
          <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,1)] pointer-events-none"></div>
        </div>
        
        {/* Parallax Halo Layers */}
        <div className={`absolute inset-[-15px] rounded-full border border-white/5 transition-all duration-[2000ms] ${isConnected ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}></div>
        <div className={`absolute inset-[-30px] rounded-full border border-white/[0.02] transition-all duration-[3000ms] ${isConnected ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}></div>
      </div>
    </div>
  );
};
