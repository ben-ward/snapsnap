# Implementation Plan: SnapSnap MVP

**Branch**: `mvp` | **Date**: 2026-02-02 | **Spec**: `.specify/specs/mvp.md`

## Summary

Build a push-to-talk voice interface for OpenClaw using Expo (React Native). On-device STT/TTS keeps audio local; only text travels over WebSocket to the gateway. Chat-style UI with large PTT button optimized for one-handed use while walking/running.

## Technical Context

**Framework**: Expo SDK 52+ (React Native)  
**Language**: TypeScript  
**Primary Dependencies**:
- `expo-speech` — On-device TTS
- `expo-speech-recognition` or `@jamsch/expo-speech-recognition` — On-device STT
- `expo-secure-store` — Secure token storage
- `expo-camera` or `expo-barcode-scanner` — QR code scanning
- `expo-haptics` — Tactile feedback on PTT

**Storage**: AsyncStorage for conversation history, SecureStore for auth token  
**Testing**: Jest + React Native Testing Library  
**Target Platform**: iOS 15+ and Android 10+  
**Project Type**: Mobile (Expo managed workflow)  
**Performance Goals**: 
- PTT touch response <50ms
- TTS interrupt <100ms
- Cold start <2s
**Constraints**: 
- No audio over network (privacy, latency)
- One-handed operation
- Works on 3G/poor connections (text-only payloads)
**Scale/Scope**: Single-user app, 1 gateway connection, ~10 screens max

## Constitution Check

| Principle | Status | Notes |
|-----------|--------|-------|
| I. On-Device Voice | ✅ | expo-speech + expo-speech-recognition, no audio to server |
| II. One-Handed Operation | ✅ | Large PTT button, no small targets, thumb-reachable |
| III. Chat-Centric UI | ✅ | FlatList message history, PTT pinned at bottom |
| IV. Fast Interactions | ✅ | Performance targets in NFRs, interruption supported |
| V. Expo + Minimal Deps | ✅ | 5 Expo SDK deps, no native modules required |

## Project Structure

### Documentation

```text
.specify/
├── memory/
│   └── constitution.md      # Project principles
├── specs/
│   ├── mvp.md               # Feature specification
│   ├── plan.md              # This file
│   └── tasks.md             # Task breakdown (next step)
└── templates/               # Speckit templates
```

### Source Code

```text
app/                         # Expo Router app directory
├── (tabs)/
│   ├── index.tsx            # Main chat screen
│   ├── settings.tsx         # Settings screen
│   └── _layout.tsx          # Tab layout
├── pair.tsx                 # QR pairing screen
├── _layout.tsx              # Root layout
└── +not-found.tsx           # 404 screen

src/
├── components/
│   ├── ChatMessage.tsx      # Single message bubble
│   ├── ChatList.tsx         # Scrollable message list
│   ├── PTTButton.tsx        # Push-to-talk button
│   ├── ConnectionStatus.tsx # Status indicator
│   └── VoicePicker.tsx      # Voice selection UI
├── hooks/
│   ├── useWebSocket.ts      # Gateway connection
│   ├── useSpeechRecognition.ts  # STT wrapper
│   ├── useSpeechSynthesis.ts    # TTS wrapper
│   └── useConversation.ts   # Message state management
├── services/
│   ├── gateway.ts           # WebSocket client
│   ├── storage.ts           # AsyncStorage + SecureStore helpers
│   └── qr.ts                # QR code parsing
├── types/
│   └── index.ts             # TypeScript interfaces
└── utils/
    └── index.ts             # Helpers

__tests__/
├── components/              # Component tests
├── hooks/                   # Hook tests
└── services/                # Service tests
```

## Dependencies

### Production

```json
{
  "expo": "~52.0.0",
  "expo-router": "~4.0.0",
  "expo-speech": "~12.0.0",
  "@jamsch/expo-speech-recognition": "^1.0.0",
  "expo-secure-store": "~13.0.0",
  "expo-camera": "~15.0.0",
  "expo-haptics": "~13.0.0",
  "react": "18.2.0",
  "react-native": "0.74.0"
}
```

### Development

```json
{
  "typescript": "~5.3.0",
  "@types/react": "~18.2.0",
  "jest": "^29.0.0",
  "@testing-library/react-native": "^12.0.0"
}
```

## Key Technical Decisions

### 1. WebSocket vs REST

**Decision**: WebSocket  
**Rationale**: Persistent connection for real-time responses, supports bidirectional communication, matches OpenClaw gateway protocol.

### 2. STT Library

**Decision**: `@jamsch/expo-speech-recognition`  
**Rationale**: Expo-compatible, uses native speech recognition, works offline with downloaded language packs, actively maintained.

### 3. State Management

**Decision**: React hooks + Context (no Redux/Zustand)  
**Rationale**: App is simple enough. Single conversation, single connection. Constitution principle V (minimal deps).

### 4. Navigation

**Decision**: Expo Router (file-based)  
**Rationale**: Standard for new Expo projects, simple for our 3-4 screens.

### 5. Message Persistence

**Decision**: AsyncStorage with JSON  
**Rationale**: Simple, sufficient for conversation history. No need for SQLite complexity.

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| STT accuracy varies by device | Medium | Medium | Show transcription, let user retry |
| TTS voice quality inconsistent | Medium | Low | Let user select preferred voice |
| WebSocket disconnects silently | Medium | High | Heartbeat ping, connection status UI |
| App Store rejection (permissions) | Low | High | Clear permission explanations, only request when needed |
| Expo SDK limitations | Low | Medium | Fallback to bare workflow if needed |

## Out of Scope (MVP)

- Wake word / always-on listening
- Multiple gateway connections
- Message search
- Rich media (images, files)
- End-to-end encryption
- Apple Watch / WearOS companion
