# SnapSnap - Voice Interface for OpenClaw

> Push-to-talk mobile app for interacting with your OpenClaw instance

## Overview

SnapSnap is a mobile app (iOS/Android, built with Expo) that lets you talk to your OpenClaw agent like a personal assistant. Hold a button, speak, get a response — like a walkie-talkie to your AI.

## Target Audience

- OpenClaw power users
- Technical users who self-host
- People who want voice AI with real integrations (not just chat)

## Primary Use Case

**Walking/Running** — Quick voice interactions while on the move.

- Checking tasks and calendar
- Adding reminders or notes
- Quick questions to the agent
- Hands-free, eyes-free operation (mostly)

### UX Implications
- **One-handed operation** — large PTT button, thumb-friendly
- **Works with earbuds** — Bluetooth audio in/out
- **Quick interactions** — optimized for short back-and-forth

## UI Concept

**Chat-style message history takes up most of the screen.**

```
┌─────────────────────────────┐
│  SnapSnap        ● Connected│
├─────────────────────────────┤
│                             │
│  ┌─────────────────────┐    │
│  │ You (8:42 AM)       │    │
│  │ What's on my        │    │
│  │ calendar today?     │    │
│  └─────────────────────┘    │
│                             │
│    ┌─────────────────────┐  │
│    │ Kibo (8:42 AM)      │  │
│    │ You have 3 events:  │  │
│    │ • 10:30 Sell ESPP   │  │
│    │ • 12:00 Pay David   │  │
│    │ • 2:30 Run/Swim     │  │
│    └─────────────────────┘  │
│                             │
│  ┌─────────────────────┐    │
│  │ You (8:43 AM)       │    │
│  │ Add "buy milk" to   │    │
│  │ my grocery list     │    │
│  └─────────────────────┘    │
│                             │
│    ┌─────────────────────┐  │
│    │ Kibo (8:43 AM)      │  │
│    │ Added "buy milk"    │  │
│    │ to groceries.       │  │
│    └─────────────────────┘  │
│                             │
├─────────────────────────────┤
│  ┌───────────────────────┐  │
│  │                       │  │
│  │    🎤 Hold to Talk    │  │
│  │                       │  │
│  └───────────────────────┘  │
└─────────────────────────────┘
```

- Messages scroll, most recent at bottom
- User messages on left, agent on right (or vice versa)
- PTT button is large and always visible at bottom
- Connection status indicator at top
- TTS plays automatically when agent responds

## Core Features

### MVP
- [ ] Push-to-talk voice input (on-device STT)
- [ ] Voice response playback (on-device TTS)
- [ ] QR code pairing with OpenClaw gateway
- [ ] Secure token storage
- [ ] Reconnection handling

### Future
- [ ] Background listening mode (wake word?)
- [ ] Widget / lock screen shortcut
- [ ] Multiple instance support
- [ ] Conversation history view
- [ ] Haptic feedback
- [ ] Optional cloud TTS for better voices (ElevenLabs, etc.)

---

## Technical Architecture

### App Stack
- **Framework:** Expo (React Native)
- **STT:** On-device speech recognition
  - iOS: `SFSpeechRecognizer` (Speech framework)
  - Android: `SpeechRecognizer` API
  - Expo: `expo-speech-recognition` or `react-native-voice`
- **TTS:** On-device text-to-speech
  - iOS: `AVSpeechSynthesizer` (multiple Siri voices available)
  - Android: `TextToSpeech` API (Google voices)
  - Expo: `expo-speech`
- **Storage:** `expo-secure-store` for tokens
- **Network:** WebSocket to OpenClaw gateway

### Why On-Device STT/TTS?

| Benefit | Description |
|---------|-------------|
| **Low latency** | No audio over network — only text |
| **Works offline** | Voice I/O works even with bad connection |
| **Privacy** | Audio never leaves the device |
| **Free** | No Whisper/ElevenLabs API costs |
| **Simple** | Gateway just handles text, no audio processing |

**Tradeoff:** Device voices aren't as expressive as ElevenLabs, but they're good enough for a personal assistant.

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

### Voice Flow (On-Device STT/TTS)

```
┌─────────────────────────────────────┐          ┌─────────────────┐
│              Mobile App             │          │    Gateway      │
│  ┌─────────┐  ┌─────┐  ┌─────────┐  │          │   (OpenClaw)    │
│  │   STT   │  │     │  │   TTS   │  │          │                 │
│  │ (local) │  │ App │  │ (local) │  │          │                 │
│  └─────────┘  └─────┘  └─────────┘  │          └─────────────────┘
└─────────────────────────────────────┘
       │                                                │
       │  1. User holds PTT button                      │
       │                                                │
       │  2. Device STT transcribes speech → text       │
       │                                                │
       │  3. User releases button                       │
       │                                                │
       │  4. Send TEXT to gateway ──────────────────────▶
       │     (tiny payload, fast)                       │
       │                                                │
       │                              5. Agent processes│
       │                                                │
       │                              6. Agent responds │
       │                                                │
       ◀─────────────────── 7. TEXT response returned ──│
       │                                                │
       │  8. Device TTS speaks response                 │
       │                                                │
```

**Key insight:** Audio never hits the network. Only text is transmitted, which is:
- Fast (few bytes vs megabytes of audio)
- Resilient (works on 3G, bad WiFi)
- Private (voice stays on device)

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

With on-device STT/TTS, gateway requirements are minimal:

- [ ] QR code generation (web UI or CLI)
- [ ] Voice client WebSocket role (or reuse existing operator role)
- [ ] Text message handling (already exists!)

**No new audio infrastructure needed.** The gateway already handles text messages from operators. SnapSnap is essentially a voice-enabled operator client.

### Message Format

Could use existing message format:
```json
{
  "type": "message",
  "content": "What's on my calendar tomorrow?",
  "source": "snapsnap"
}
```

Response:
```json
{
  "type": "response", 
  "content": "You have 3 events tomorrow: ...",
  "source": "agent"
}
```

---

## Device Voice Options

### iOS TTS Voices
- **Siri voices** — Best quality, requires iOS 15+
- **Enhanced voices** — Good quality, ~40MB download each
- **Standard voices** — Decent, pre-installed

### Android TTS Voices
- **Google TTS** — Best quality on most devices
- **Samsung TTS** — Good on Samsung devices
- **Device default** — Varies widely

### Voice Selection
Let user pick their preferred voice in settings. Store preference, use it for all responses.

---

## Decided

- **Interruption** — Yes. Pressing PTT while TTS is playing stops playback and starts listening. Natural conversation flow.

## Open Questions

1. **Latency budget** — Target <1s from button release to TTS start?
2. **Streaming** — Stream STT results as user speaks? (live transcription)
3. **Offline mode** — Queue messages when disconnected?
4. **Multi-turn** — Keep conversation context? (probably yes, gateway handles this)

---

## Milestones

### Phase 1: Proof of Concept
- [ ] Basic Expo app with PTT button
- [ ] On-device STT (speech → text)
- [ ] On-device TTS (text → speech)
- [ ] Hardcoded WebSocket to test gateway
- [ ] Send text, receive text, speak it

### Phase 2: Pairing & Auth
- [ ] QR code scanning (expo-camera or expo-barcode-scanner)
- [ ] Parse gateway URL + token from QR
- [ ] Secure token storage
- [ ] Reconnection logic
- [ ] Connection status indicator

### Phase 3: Polish
- [ ] UI/UX refinement (animations, feedback)
- [ ] Voice selection settings
- [ ] Error handling (network, permissions)
- [ ] Haptic feedback on PTT
- [ ] App icon and splash screen

### Phase 4: Ship
- [ ] TestFlight / Play Store internal testing
- [ ] Documentation
- [ ] App Store submission

---

## Name Ideas

- SnapSnap (current)
- OpenTalk
- ClawTalk
- VoxClaw
- PushClaw
- Talkie

---

## Resources

- [expo-speech (TTS)](https://docs.expo.dev/versions/latest/sdk/speech/)
- [expo-speech-recognition](https://github.com/jamsch/expo-speech-recognition)
- [react-native-voice (alternative STT)](https://github.com/react-native-voice/voice)
- [OpenClaw Nodes Docs](https://docs.openclaw.ai/nodes)
- [Tailscale](https://tailscale.com/)

---

*Last updated: 2026-02-02*
