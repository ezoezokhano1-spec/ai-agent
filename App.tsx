
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { AICore } from './components/AICore';
import { ConnectionStatus, TranscriptionEntry, SystemMetrics } from './types';
import { MODEL_NAME, SYSTEM_INSTRUCTION } from './constants';
import { encode, decode, decodeAudioData } from './utils/audioUtils';

const FRAME_RATE = 3; 
const JPEG_QUALITY = 0.5;

interface Process {
  name: string;
  cpu: number;
  mem: number;
}

const App: React.FC = () => {
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [transcriptions, setTranscriptions] = useState<TranscriptionEntry[]>([]);
  const [textInput, setTextInput] = useState('');
  const [metrics, setMetrics] = useState<SystemMetrics>({
    load: 22, memory: 15, uptime: 0, latency: 0
  });
  const [processes, setProcesses] = useState<Process[]>([
    { name: 'Core Helper (Renderer)', cpu: 54.0, mem: 2.1 },
    { name: 'NodeServer', cpu: 37.0, mem: 0.3 },
    { name: 'Core Helper (GPU)', cpu: 30.9, mem: 1.5 },
    { name: 'Core Helper (Plugin)', cpu: 21.2, mem: 1.3 },
    { name: 'CoreAudioD', cpu: 19.1, mem: 0.5 }
  ]);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isCamOn, setIsCamOn] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameIntervalRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Critical fix: Attach stream to video element whenever isCamOn or streamRef changes
  useEffect(() => {
    if (isCamOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(e => console.error("Auto-play blocked:", e));
    }
  }, [isCamOn]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        load: status === ConnectionStatus.CONNECTED ? Math.floor(20 + Math.random() * 15) : 10,
        memory: status === ConnectionStatus.CONNECTED ? Math.floor(14 + Math.random() * 5) : 12,
        uptime: prev.uptime + 1,
        latency: status === ConnectionStatus.CONNECTED ? Math.floor(15 + Math.random() * 15) : 0
      }));

      setProcesses(prev => prev.map(p => ({
        ...p,
        cpu: parseFloat((p.cpu + (Math.random() - 0.5) * 2).toFixed(1))
      })));
    }, 2000);
    return () => clearInterval(interval);
  }, [status]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [transcriptions, isThinking]);

  // Memoized transcription helper to maintain conversation history
  const addTranscription = useCallback((role: 'user' | 'core', text: string) => {
    if (!text.trim()) return;
    setTranscriptions(prev => {
      const last = prev[prev.length - 1];
      if (last && last.role === role && (Date.now() - last.timestamp < 4000)) {
        return [...prev.slice(0, -1), { ...last, text: last.text + " " + text, timestamp: Date.now() }];
      }
      return [...prev, { id: Date.now().toString() + Math.random(), role, text, timestamp: Date.now() }];
    });
  }, []);

  const handleMessage = useCallback(async (message: LiveServerMessage) => {
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio && outputAudioContextRef.current) {
      setIsThinking(false);
      const ctx = outputAudioContextRef.current;
      nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
      try {
        const audioData = decode(base64Audio);
        const audioBuffer = await decodeAudioData(audioData, ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.addEventListener('ended', () => sourcesRef.current.delete(source));
        source.start(nextStartTimeRef.current);
        nextStartTimeRef.current += audioBuffer.duration;
        sourcesRef.current.add(source);
      } catch (e) { console.error(e); }
    }

    if (message.serverContent?.inputTranscription) {
      addTranscription('user', message.serverContent.inputTranscription.text);
    }
    if (message.serverContent?.outputTranscription) {
      addTranscription('core', message.serverContent.outputTranscription.text);
    }
    if (message.serverContent?.interrupted) {
      sourcesRef.current.forEach(s => { try { s.stop(); } catch(e){} });
      sourcesRef.current.clear();
      nextStartTimeRef.current = 0;
      setIsThinking(false);
    }
  }, [addTranscription]);

  const startSession = async (useVideo: boolean = false) => {
    setStatus(ConnectionStatus.CONNECTING);
    try {
      if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      if (!outputAudioContextRef.current) outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      await audioContextRef.current.resume();
      await outputAudioContextRef.current.resume();

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: useVideo ? { width: 1280, height: 720 } : false 
      });
      streamRef.current = stream;
      if (useVideo) setIsCamOn(true);

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const sessionPromise = ai.live.connect({
        model: MODEL_NAME,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setStatus(ConnectionStatus.CONNECTED);
            setIsMicOn(true);
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob })).catch(()=>{});
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
            
            if (useVideo) {
              frameIntervalRef.current = window.setInterval(() => {
                if (videoRef.current && canvasRef.current && sessionRef.current) {
                   const canvas = canvasRef.current;
                   const ctx = canvas.getContext('2d');
                   const video = videoRef.current;
                   if (video.videoWidth === 0) return;
                   canvas.width = 480; 
                   canvas.height = 360;
                   ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
                   canvas.toBlob(blob => {
                     if (blob) {
                       const reader = new FileReader();
                       reader.onloadend = () => {
                         const base64 = (reader.result as string).split(',')[1];
                         sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64, mimeType: 'image/jpeg' } }));
                       };
                       reader.readAsDataURL(blob);
                     }
                   }, 'image/jpeg', JPEG_QUALITY);
                }
              }, 1000 / FRAME_RATE);
            }
          },
          onmessage: handleMessage,
          onclose: () => stopSession(),
          onerror: (e) => {
            console.error("Link error:", e);
            setStatus(ConnectionStatus.ERROR);
            stopSession();
          }
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) { 
      setStatus(ConnectionStatus.ERROR); 
    }
  };

  const stopSession = () => {
    if (sessionRef.current) try { sessionRef.current.close(); } catch(e){} sessionRef.current = null;
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null;
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    setStatus(ConnectionStatus.DISCONNECTED);
    setIsMicOn(false); setIsCamOn(false); setIsThinking(false);
  };

  // Handles text-based command execution via the Live API session
  const handleSendText = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || status !== ConnectionStatus.CONNECTED || !sessionRef.current) return;

    const text = textInput.trim();
    try {
      // Send text parts to the active live session for processing
      sessionRef.current.sendRealtimeInput({
        parts: [{ text }]
      });
      addTranscription('user', text);
      setTextInput('');
      setIsThinking(true);
    } catch (err) {
      console.error("Failed to execute system command:", err);
    }
  }, [textInput, status, addTranscription]);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#050608] overflow-hidden select-none">
      <div className="scanline"></div>
      
      {/* Top OS Menu Bar */}
      <nav className="h-7 w-full px-4 border-b border-white/5 flex items-center justify-between text-[11px] font-medium text-slate-400 bg-black/40 backdrop-blur-xl z-[100]">
        <div className="flex gap-5 items-center">
          <span className="text-white font-black text-xs hover:text-cyan-400 transition-colors cursor-pointer">View</span>
          <span className="hover:text-cyan-400 transition-colors cursor-pointer">Window</span>
          <span className="hover:text-cyan-400 transition-colors cursor-pointer">Help</span>
        </div>
        <div className="flex gap-6 items-center uppercase tracking-widest text-[10px]">
          <span className="hover:text-white transition-colors cursor-pointer">Contacts</span>
          <span className="hover:text-white transition-colors cursor-pointer">Notes</span>
          <span className="hover:text-white transition-colors cursor-pointer">Connect</span>
          <span className="hover:text-white transition-colors cursor-pointer">Phone</span>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${status === ConnectionStatus.CONNECTED ? 'bg-cyan-500 shadow-[0_0_8px_#22d3ee]' : 'bg-slate-700'}`}></span>
            <span className={status === ConnectionStatus.CONNECTED ? 'text-cyan-400' : 'text-slate-600'}>Online</span>
          </div>
        </div>
      </nav>

      <main className="flex-1 w-full grid grid-cols-[360px_1fr_420px] gap-2 p-2 overflow-hidden relative">
        
        {/* LEFT PANEL: INPUT & METRICS */}
        <div className="flex flex-col gap-2 overflow-hidden">
          {/* SENSOR INPUT */}
          <div className="panel-container flex-1 flex flex-col min-h-0">
             <div className="h-8 px-4 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
                <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Input_Sensor</span>
                <span className="text-[8px] text-slate-600 mono">Live_Stream_0x1</span>
             </div>
             <div className="flex-1 p-2">
                <div className="w-full h-full bg-black rounded-lg border border-white/5 overflow-hidden relative shadow-2xl">
                   <video 
                      ref={videoRef} 
                      autoPlay 
                      muted 
                      playsInline 
                      className={`w-full h-full object-cover scale-x-[-1] transition-opacity duration-1000 ${isCamOn ? 'opacity-100' : 'opacity-0'}`} 
                   />
                   {!isCamOn && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-800 gap-3">
                        <svg className="w-12 h-12 opacity-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15a2.25 2.25 0 002.25-2.25V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                        </svg>
                        <span className="text-[9px] tracking-[0.5em] font-black opacity-20">NO_INPUT_DETECTED</span>
                      </div>
                   )}
                   <div className="absolute top-3 left-3 flex gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${isCamOn ? 'bg-red-500 animate-pulse' : 'bg-slate-800'}`}></div>
                      <div className={`w-1.5 h-1.5 rounded-full ${status === ConnectionStatus.CONNECTED ? 'bg-cyan-500' : 'bg-slate-800'}`}></div>
                   </div>
                </div>
             </div>
          </div>

          {/* SYSTEM METRICS */}
          <div className="panel-container h-[280px] flex flex-col">
             <div className="h-8 px-4 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
                <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">System Metrics</span>
                <span className="text-[8px] text-green-500/40 animate-pulse">● Inline</span>
             </div>
             <div className="flex-1 p-4 flex flex-col gap-5 overflow-hidden">
                <div className="grid grid-cols-2 gap-4">
                   <div className="flex flex-col gap-2">
                      <span className="text-[10px] text-slate-500 font-bold tracking-widest">Load</span>
                      <div className="flex items-end gap-2">
                         <span className="text-2xl font-black text-white tracking-tighter">{metrics.load}%</span>
                         <div className="flex-1 h-2 bg-white/5 rounded-full mb-1.5 overflow-hidden">
                            <div className="h-full bg-cyan-500 transition-all duration-700" style={{ width: `${metrics.load}%` }}></div>
                         </div>
                      </div>
                   </div>
                   <div className="flex flex-col gap-2">
                      <span className="text-[10px] text-slate-500 font-bold tracking-widest">RAM Usage</span>
                      <div className="flex items-end gap-2">
                         <span className="text-2xl font-black text-violet-500 tracking-tighter">{metrics.memory}%</span>
                         <div className="flex-1 h-2 bg-white/5 rounded-full mb-1.5 overflow-hidden">
                            <div className="h-full bg-violet-500 transition-all duration-700" style={{ width: `${metrics.memory}%` }}></div>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="flex-1 border-t border-white/5 pt-3 overflow-hidden">
                   <p className="text-[10px] font-black text-slate-600 mb-2 uppercase">Top Processes</p>
                   <div className="space-y-1.5">
                      <div className="flex text-[9px] text-slate-600 font-bold px-1 uppercase mb-1">
                         <span className="flex-1">Name</span>
                         <span className="w-12 text-right">CPU</span>
                         <span className="w-12 text-right">MEM</span>
                      </div>
                      <div className="space-y-1 overflow-y-auto max-h-[100px] scroll-hide">
                         {processes.map((p, idx) => (
                            <div key={idx} className="flex text-[10px] mono px-1 group hover:bg-white/[0.02] transition-colors py-0.5">
                               <span className="flex-1 text-slate-400 group-hover:text-cyan-400">{p.name}</span>
                               <span className="w-12 text-right text-cyan-600">{p.cpu}%</span>
                               <span className="w-12 text-right text-violet-800">{p.mem}%</span>
                            </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* CENTER PANEL: CORE SYSTEM */}
        <div className="panel-container flex flex-col items-center justify-center bg-transparent border-none">
          <div className="absolute top-10 flex flex-col items-center gap-1.5">
             <span className="text-[12px] font-black text-slate-500 uppercase tracking-[0.6em]">Core System</span>
             <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
          </div>

          <div className={`transition-all duration-[1500ms] transform ${status === ConnectionStatus.CONNECTED ? 'scale-125' : 'scale-100 opacity-30'}`}>
             <AICore isThinking={isThinking} isConnected={status === ConnectionStatus.CONNECTED} isListening={isMicOn} />
          </div>

          <div className="absolute bottom-16 flex flex-col items-center gap-6">
             {status === ConnectionStatus.DISCONNECTED || status === ConnectionStatus.ERROR ? (
                <div className="flex gap-4 animate-fade-in-up">
                   <button 
                      onClick={() => startSession(false)} 
                      className="px-14 py-5 bg-white text-black text-[11px] font-black uppercase tracking-[0.4em] rounded-lg hover:bg-cyan-400 active:scale-95 transition-all shadow-[0_0_50px_rgba(255,255,255,0.15)]"
                   >
                      Initialize
                   </button>
                   <button 
                      onClick={() => startSession(true)} 
                      className="px-10 py-5 border border-white/20 text-cyan-400 text-[11px] font-black uppercase tracking-[0.3em] rounded-lg hover:bg-white/5 transition-all"
                   >
                      Vision_Link
                   </button>
                </div>
             ) : (
                <button 
                   onClick={stopSession} 
                   className="group relative flex items-center justify-center px-20 py-5 bg-red-600/10 border border-red-500/40 text-red-500 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-2xl"
                >
                   <svg className="w-4 h-4 mr-3" fill="currentColor" viewBox="0 0 24 24"><path d="M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.58-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83z"/></svg>
                   <span className="text-[12px] font-black uppercase tracking-[0.5em]">End</span>
                   <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></div>
                </button>
             )}
             <p className="text-[9px] mono text-slate-700 font-bold uppercase tracking-[0.5em]">Created with &hearts; Bhavesh Pandey</p>
          </div>
        </div>

        {/* RIGHT PANEL: TRANSCRIPT */}
        <div className="panel-container flex flex-col overflow-hidden">
          <div className="h-8 px-4 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
             <span className="text-[10px] font-black text-slate-100 uppercase tracking-widest">Transcript</span>
             <span className="text-[8px] text-slate-600 mono">Log_Index: 0x22F</span>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-8 scroll-hide bg-gradient-to-b from-transparent to-black/30">
            {transcriptions.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-10 gap-5">
                 <div className="w-16 h-16 border-2 border-dashed border-white rounded-full animate-spin-slow"></div>
                 <p className="text-[10px] mono uppercase tracking-[0.6em] text-center font-black leading-relaxed">Neural_Module<br/>Ready_For_Sequence</p>
              </div>
            ) : (
              transcriptions.map(t => (
                <div key={t.id} className={`flex flex-col ${t.role === 'user' ? 'items-end' : 'items-start animate-fade-in-up'}`}>
                  <div className={`flex items-center gap-2 mb-2 ${t.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <span className={`text-[10px] font-black mono tracking-widest ${t.role === 'user' ? 'text-cyan-400' : 'text-slate-500'}`}>
                      {t.role === 'user' ? 'Input' : 'Core'}
                    </span>
                    <span className="text-[7px] text-slate-700 font-black">[{new Date(t.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' })}]</span>
                  </div>
                  <div className={`p-4 text-[13px] leading-relaxed rounded-xl ${t.role === 'user' ? 'bg-cyan-500/[0.05] text-cyan-50 border border-cyan-500/10' : 'text-slate-300 font-light border-l border-white/5 pl-5 italic'}`}>
                    {t.text}
                  </div>
                </div>
              ))
            )}
            {isThinking && (
              <div className="flex flex-col gap-3 items-start animate-pulse">
                <span className="text-[9px] text-cyan-500 font-black uppercase tracking-widest">Synthesizing_Logic...</span>
                <div className="flex gap-1.5">
                   <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></div>
                   <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                   <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSendText} className="p-4 bg-black/60 border-t border-white/5 focus-within:border-cyan-500/30 transition-all">
             <div className="relative group">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-cyan-500 font-black group-focus-within:text-white transition-colors">/</span>
                <input 
                  type="text" 
                  value={textInput} 
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="EXECUTE_COMMAND..."
                  disabled={status !== ConnectionStatus.CONNECTED}
                  className="w-full bg-transparent border-none pl-6 text-[12px] mono text-cyan-300 placeholder-slate-800 focus:outline-none tracking-tighter"
                />
             </div>
          </form>
        </div>

        <canvas ref={canvasRef} className="hidden" />

        {/* Dynamic bottom dock */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 h-14 px-5 bg-white/[0.03] border border-white/5 backdrop-blur-3xl rounded-2xl flex items-center gap-6 shadow-2xl z-[100] transition-all hover:bg-white/[0.05]">
           <div className="dock-icon flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white cursor-pointer">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-12.5c-2.48 0-4.5 2.02-4.5 4.5s2.02 4.5 4.5 4.5 4.5-2.02 4.5-4.5-2.02-4.5-4.5-4.5z"/></svg>
           </div>
           <div className="dock-icon flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8h16v10z"/></svg>
           </div>
           <div className="dock-icon flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 11c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 2c0-3.31-2.69-6-6-6s-6 2.69-6 6c0 2.22 1.21 4.15 3 5.19l1-1.74c-1.19-.7-2-1.97-2-3.45 0-2.21 1.79-4 4-4s4 1.79 4 4c0 1.48-.81 2.75-2 3.45l1 1.74c1.79-1.04 3-2.97 3-5.19z"/></svg>
           </div>
           <div className="h-6 w-[1px] bg-white/10"></div>
           <div className="dock-icon flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
           </div>
           <div className="dock-icon flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
           </div>
        </div>
      </main>
    </div>
  );
};

export default App;
