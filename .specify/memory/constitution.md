# SnapSnap Constitution

## Core Principles

### I. On-Device Voice Processing
All speech-to-text and text-to-speech processing happens on the device. Audio never leaves the phone. This ensures privacy, reduces latency, eliminates API costs, and works on poor connections. The gateway only receives and sends text.

### II. One-Handed Operation
The app must be fully usable with one hand while walking or running. The PTT button must be large and thumb-reachable. No small tap targets. No gestures that require two hands. Visual feedback must be glanceable.

### III. Chat-Centric UI
The message history takes up most of the screen. Users see the conversation flow (their transcribed speech + agent responses). This provides context, lets users verify transcription accuracy, and creates a familiar chat UX. The PTT button is always visible at the bottom.

### IV. Fast Interactions
Target < 1 second from button release to TTS playback start. Optimize for short, quick exchanges. No unnecessary loading states. Connection status must be immediately visible. Interruption (PTT during TTS) must feel instant.

### V. Expo + Minimal Dependencies
Built with Expo (React Native) for cross-platform iOS/Android from one codebase. Prefer Expo SDK modules over third-party libraries. Keep dependencies minimal. No native modules unless absolutely necessary.

## Technical Constraints

- **Network**: Text-only over WebSocket (no audio streaming to server)
- **Auth**: QR code pairing with secure token storage (expo-secure-store)
- **Audio**: expo-speech for TTS, expo-speech-recognition or react-native-voice for STT
- **State**: Local conversation history, persisted across sessions
- **Target**: iOS 15+ and Android 10+

## Quality Standards

- App must work offline for voice I/O (only gateway connection needed for agent responses)
- PTT button must respond within 50ms of touch
- TTS interruption must stop audio within 100ms
- Reconnection must be automatic and silent when possible
- Error states must be clearly communicated but not block core functionality

## Governance

This constitution guides all development decisions for SnapSnap. When in doubt, refer to the principles in order (I → V). Amendments require updating this document and noting the change.

**Version**: 1.0.0 | **Ratified**: 2026-02-02 | **Last Amended**: 2026-02-02
