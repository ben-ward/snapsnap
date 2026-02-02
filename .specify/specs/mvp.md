# Feature Specification: SnapSnap MVP

**Feature Branch**: `mvp`  
**Created**: 2026-02-02  
**Status**: Draft  
**Input**: Push-to-talk voice interface for OpenClaw, optimized for walking/running use case

## User Scenarios & Testing

### User Story 1 - Voice Query (Priority: P1)

User holds the PTT button, asks a question ("What's on my calendar today?"), releases button, and hears the agent's spoken response while seeing the text exchange on screen.

**Why this priority**: This is the core interaction loop. Without this, there's no app.

**Independent Test**: Can be fully tested with a hardcoded gateway endpoint. User speaks, sees transcription, gets response, hears TTS. Delivers immediate value as a voice interface to OpenClaw.

**Acceptance Scenarios**:

1. **Given** app is connected to gateway, **When** user holds PTT and speaks "What time is it?", **Then** speech is transcribed and displayed as user message
2. **Given** user has released PTT after speaking, **When** transcription completes, **Then** text is sent to gateway within 200ms
3. **Given** gateway returns response, **When** response is received, **Then** agent message appears AND TTS begins automatically
4. **Given** TTS is playing, **When** user presses PTT, **Then** TTS stops immediately and STT begins

---

### User Story 2 - QR Code Pairing (Priority: P2)

User scans a QR code displayed by their OpenClaw gateway to connect the app. The connection persists across app restarts.

**Why this priority**: Required for connecting to user's own gateway. Without this, app only works with hardcoded endpoints. But P1 can be tested without it.

**Independent Test**: Can be tested by generating a test QR code with gateway URL + token. Scan → connect → verify persistent storage.

**Acceptance Scenarios**:

1. **Given** user is on pairing screen, **When** camera scans valid QR code, **Then** app extracts gateway URL and token
2. **Given** valid QR data extracted, **When** app connects to gateway, **Then** connection status shows "Connected"
3. **Given** successful connection, **When** app is force-closed and reopened, **Then** app auto-reconnects without re-scanning
4. **Given** invalid or expired token, **When** connection fails, **Then** user sees clear error and option to re-scan

---

### User Story 3 - Connection Recovery (Priority: P3)

When network drops (user enters elevator, tunnel, etc.), app automatically reconnects when network returns. User is informed of connection state but not blocked from reviewing history.

**Why this priority**: Important for real-world use while walking/running, but app is still useful for viewing history when offline.

**Independent Test**: Can be tested by toggling airplane mode. Verify status indicator, auto-reconnect, and that pending messages are sent on reconnect.

**Acceptance Scenarios**:

1. **Given** app is connected, **When** network drops, **Then** status indicator shows "Disconnected" within 2 seconds
2. **Given** app is disconnected, **When** network returns, **Then** app reconnects automatically within 5 seconds
3. **Given** app is disconnected, **When** user presses PTT, **Then** STT still works, message is queued, and user is informed it will send when connected
4. **Given** queued messages exist, **When** connection restored, **Then** queued messages are sent in order

---

### User Story 4 - Voice Selection (Priority: P4)

User can choose their preferred TTS voice from available device voices in settings.

**Why this priority**: Nice-to-have personalization. Default device voice works fine for MVP.

**Independent Test**: Can be tested by opening settings, selecting different voice, verifying TTS uses selected voice.

**Acceptance Scenarios**:

1. **Given** user opens settings, **When** viewing voice options, **Then** all available device voices are listed
2. **Given** user selects a voice, **When** next TTS plays, **Then** selected voice is used
3. **Given** user has selected a voice, **When** app restarts, **Then** voice preference is preserved

---

### Edge Cases

- What happens when STT returns empty transcription? → Show "Didn't catch that, try again" message, don't send empty message
- What happens when STT fails (permission denied)? → Show clear error with link to settings
- What happens when TTS fails? → Show message text, log error, don't crash
- What happens when gateway returns error? → Show error message from gateway or generic "Something went wrong"
- What happens when QR code is malformed? → Show "Invalid QR code" and keep camera active
- What happens when user speaks for very long (>60s)? → Stop recording at limit, send what was captured
- What happens when device volume is zero? → Show visual indicator that TTS is "playing" (muted)

## Requirements

### Functional Requirements

- **FR-001**: App MUST transcribe speech to text using on-device STT (no network for audio)
- **FR-002**: App MUST convert agent text responses to speech using on-device TTS
- **FR-003**: App MUST display conversation history in scrollable chat view
- **FR-004**: App MUST send transcribed text to gateway via WebSocket
- **FR-005**: App MUST receive text responses from gateway via WebSocket
- **FR-006**: App MUST scan QR codes containing gateway URL and auth token
- **FR-007**: App MUST store auth token securely (expo-secure-store)
- **FR-008**: App MUST auto-reconnect when network is restored
- **FR-009**: App MUST show connection status (connected/disconnected/connecting)
- **FR-010**: App MUST allow TTS interruption by pressing PTT
- **FR-011**: App MUST persist conversation history locally
- **FR-012**: App MUST be usable one-handed with thumb-reachable PTT button

### Non-Functional Requirements

- **NFR-001**: PTT button MUST respond to touch within 50ms
- **NFR-002**: TTS MUST stop within 100ms of PTT press
- **NFR-003**: Time from PTT release to TTS start MUST be <1 second (excluding network latency)
- **NFR-004**: App MUST support iOS 15+ and Android 10+
- **NFR-005**: App MUST request only necessary permissions (microphone, camera for QR)

### Key Entities

- **Message**: Represents a single exchange (role: user|agent, text, timestamp, status: sent|pending|failed)
- **Conversation**: Collection of messages with a gateway session
- **Connection**: Gateway URL, auth token, connection state, last connected timestamp
- **Settings**: TTS voice preference, other user preferences

## Success Criteria

### Measurable Outcomes

- **SC-001**: User can complete voice query round-trip in <3 seconds (on good network)
- **SC-002**: App reconnects automatically within 5 seconds of network restoration
- **SC-003**: PTT interaction feels instant (<50ms visual feedback)
- **SC-004**: 95% of STT transcriptions are accurate enough to be understood by agent
- **SC-005**: App cold-start to ready-to-talk in <2 seconds
- **SC-006**: Battery drain is acceptable for 30+ minutes of intermittent use
