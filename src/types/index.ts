// Message types
export type MessageRole = 'user' | 'agent';
export type MessageStatus = 'sent' | 'pending' | 'failed';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  status: MessageStatus;
}

// Connection types
export type ConnectionState = 'disconnected' | 'connecting' | 'connected';

export interface Connection {
  gatewayUrl: string;
  token: string;
  state: ConnectionState;
  lastConnected: number | null;
}

// Settings types
export interface Settings {
  voiceId: string | null;
  voiceName: string | null;
}

// Gateway message types
export interface GatewayMessage {
  type: 'message' | 'response' | 'error';
  content: string;
  source?: string;
}

// QR code data
export interface QRData {
  url: string;
  token: string;
}
