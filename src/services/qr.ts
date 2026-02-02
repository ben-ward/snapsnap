import { QRData } from '@/types';

/**
 * Parse QR code data from OpenClaw gateway
 * 
 * Expected formats:
 * 1. JSON: {"url": "wss://...", "token": "..."}
 * 2. URL with query: snapsnap://pair?url=wss://...&token=...
 * 3. Simple: wss://host:port?token=...
 */
export function parseQRData(data: string): QRData | null {
  try {
    // Try JSON format first
    if (data.startsWith('{')) {
      const parsed = JSON.parse(data);
      if (parsed.url && parsed.token) {
        return {
          url: parsed.url,
          token: parsed.token,
        };
      }
    }

    // Try URL format with snapsnap:// scheme
    if (data.startsWith('snapsnap://')) {
      const url = new URL(data);
      const gatewayUrl = url.searchParams.get('url');
      const token = url.searchParams.get('token');
      
      if (gatewayUrl && token) {
        return { url: gatewayUrl, token };
      }
    }

    // Try direct WebSocket URL with token in query
    if (data.startsWith('wss://') || data.startsWith('ws://')) {
      const url = new URL(data);
      const token = url.searchParams.get('token');
      
      if (token) {
        // Remove token from URL for clean gateway URL
        url.searchParams.delete('token');
        return {
          url: url.toString(),
          token,
        };
      }
    }

    return null;
  } catch (err) {
    console.error('Failed to parse QR data:', err);
    return null;
  }
}

/**
 * Validate gateway URL
 */
export function isValidGatewayUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'wss:' || parsed.protocol === 'ws:';
  } catch {
    return false;
  }
}
