# SnapSnap 🎤

> Push-to-talk voice interface for OpenClaw

Talk to your OpenClaw agent like it's Siri — but actually useful.

## Features

- 🎙️ **Push-to-talk** — Hold to speak, release to send
- 🔊 **Voice responses** — Agent replies are spoken aloud
- 💬 **Chat history** — See the conversation as it happens
- 📱 **On-device STT/TTS** — Audio never leaves your phone
- 🔗 **QR pairing** — Scan to connect to your gateway

## Requirements

- iOS 15+ or Android 10+
- OpenClaw gateway running and accessible
- Network access to gateway (Tailscale recommended)

## Setup

```bash
# Install dependencies
npm install

# Start Expo
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Pairing

1. Open SnapSnap
2. On your OpenClaw gateway, generate a pairing QR code
3. Scan the QR code with SnapSnap
4. You're connected!

## Architecture

```
┌─────────────────────────────────────┐
│              SnapSnap               │
│  ┌─────────┐  ┌─────┐  ┌─────────┐  │
│  │   STT   │→ │ App │ →│   TTS   │  │
│  │ (local) │  │     │  │ (local) │  │
│  └─────────┘  └──┬──┘  └─────────┘  │
└──────────────────┼──────────────────┘
                   │ text only
                   ▼
          ┌─────────────────┐
          │    Gateway      │
          │   (OpenClaw)    │
          └─────────────────┘
```

Audio stays on device. Only text travels over the network.

## Project Structure

```
app/                    # Expo Router screens
├── (tabs)/
│   ├── index.tsx       # Main chat screen
│   └── settings.tsx    # Settings screen
└── pair.tsx            # QR pairing screen

src/
├── components/         # UI components
├── hooks/              # React hooks
├── services/           # Storage, QR parsing
├── types/              # TypeScript types
└── utils/              # Helpers
```

## License

MIT

## Links

- [Project Plan](docs/PLAN.md)
- [Specification](.specify/specs/mvp.md)
- [Tasks](.specify/specs/tasks.md)
