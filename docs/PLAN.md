# SnapSnap - Voice Interface for OpenClaw

> Push-to-talk mobile app for interacting with your OpenClaw instance

## Overview

SnapSnap is a mobile app (iOS/Android, built with Expo) that lets you talk to your OpenClaw agent like a personal assistant. Hold a button, speak, get a response — like a walkie-talkie to your AI.

## Target Audience

- OpenClaw power users
- Technical users who self-host
- People who want voice AI with real integrations (not just chat)

## Core Features

### MVP
- [ ] Push-to-talk voice input
- [ ] Audio response playback (TTS from agent)
- [ ] QR code pairing with OpenClaw gateway
- [ ] Secure token storage
- [ ] Reconnection handling

### Future
- [ ] Background listening mode (wake word?)
- [ ] Widget / lock screen shortcut
- [ ] Multiple instance support
- [ ] Conversation history view
- [ ] Haptic feedback

---

## Technical Architecture

### App Stack
- **Framework:** Expo (React Native)
- **Audio:** expo-av for recording/playback
- **Storage:** expo-secure-store for tokens
- **Network:** WebSocket to OpenClaw gateway

### Pairing Flow

```
┌─────────────┐                      ┌─────────────────┐
│   Mobile    │                      │    Gateway      │
│    App      │                      │   (OpenClaw)    │
└─────────────┘                      └─────────────────┘
       │                                      │
       │  1. User opens pairing screen        │
       │                                      │
       │  2. Scans QR code from Gateway UI    │
       │     (contains wss://host + token)    │
       │                                      │
       │  3. App connects via WebSocket ──────▶
       │                                      │
       │  4. Gateway validates token          │
       │                                      │
       ◀────── 5. Connection confirmed ───────│
       │                                      │
       │  6. App stores token securely        │
       │                                      │
```

### Voice Flow

```
┌─────────────┐                      ┌─────────────────┐
│   Mobile    │                      │    Gateway      │
│    App      │                      │   (OpenClaw)    │
└─────────────┘                      └─────────────────┘
       │                                      │
       │  1. User holds PTT button            │
       │                                      │
       │  2. App records audio (opus/wav)     │
       │                                      │
       │  3. User releases button             │
       │                                      │
       │  4. Send audio to gateway ───────────▶
       │     (base64 or binary WS frame)      │
       │                                      │
       │  5. Gateway transcribes (STT)        │
       │                                      │
       │  6. Agent processes message          │
       │                                      │
       │  7. Agent generates response         │
       │                                      │
       │  8. Gateway synthesizes (TTS)        │
       │                                      │
       ◀───── 9. Audio response returned ─────│
       │                                      │
       │  10. App plays audio                 │
       │                                      │
```

---

## Network Connectivity

Since most OpenClaw instances bind to localhost, users need a way to reach their gateway from mobile.

### Options (ranked by ease)
1. **Tailscale** — App on same Tailnet, direct connection
2. **Cloudflare Tunnel** — Gateway exposed via CF
3. **Public VPS** — Gateway on server with public IP + TLS
4. **SSH Tunnel** — Manual, not great for mobile

### Recommendation
Document Tailscale as the primary path. It's free, easy, and secure.

---

## Gateway Requirements

OpenClaw gateway needs to support:

- [ ] QR code generation (web UI or CLI)
- [ ] Voice client WebSocket role
- [ ] Audio message handling (receive audio, return audio)
- [ ] STT integration (whisper-cpp, Deepgram, etc.)
- [ ] TTS integration (sherpa-onnx, ElevenLabs, etc.)

### New Gateway Endpoint?
Could add a dedicated voice endpoint:
```
POST /voice
Content-Type: audio/opus

<binary audio>

Response:
Content-Type: audio/opus

<binary audio response>
```

Or handle via existing WebSocket with new message types.

---

## Open Questions

1. **Latency budget** — What's acceptable? <2s round-trip?
2. **STT/TTS location** — On gateway or on device?
3. **Streaming** — Stream TTS back as it generates?
4. **Offline mode** — Queue messages when disconnected?
5. **Multi-turn** — Keep conversation context?

---

## Milestones

### Phase 1: Proof of Concept
- Basic Expo app with PTT button
- Record audio, send to test endpoint
- Play back response audio
- No pairing, hardcoded gateway

### Phase 2: Pairing & Auth
- QR code scanning
- Secure token storage
- Reconnection logic

### Phase 3: Polish
- UI/UX refinement
- Error handling
- Background audio
- App Store submission

---

## Name Ideas

- SnapSnap (current)
- OpenTalk
- ClawTalk
- VoxClaw
- PushClaw

---

## Resources

- [Expo Audio Docs](https://docs.expo.dev/versions/latest/sdk/audio/)
- [OpenClaw Nodes Docs](https://docs.openclaw.ai/nodes)
- [Tailscale](https://tailscale.com/)

---

*Last updated: 2026-02-02*
