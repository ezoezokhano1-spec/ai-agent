
export enum ConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

export interface TranscriptionEntry {
  id: string;
  role: 'user' | 'core';
  text: string;
  timestamp: number;
}

export interface SystemMetrics {
  load: number;
  memory: number;
  uptime: number;
  latency: number;
}
