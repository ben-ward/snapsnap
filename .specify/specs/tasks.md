# Tasks: SnapSnap MVP

**Input**: `.specify/specs/mvp.md`, `.specify/specs/plan.md`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel
- **[Story]**: US1=Voice Query, US2=QR Pairing, US3=Connection Recovery, US4=Voice Selection

---

## Phase 1: Setup

**Purpose**: Initialize Expo project and basic structure

- [ ] T001 Create Expo project with `npx create-expo-app snapsnap -t expo-template-blank-typescript`
- [ ] T002 Install dependencies: expo-speech, @jamsch/expo-speech-recognition, expo-secure-store, expo-camera, expo-haptics
- [ ] T003 [P] Configure Expo Router: create `app/` directory structure
- [ ] T004 [P] Create `src/` directory structure: components/, hooks/, services/, types/, utils/
- [ ] T005 [P] Add TypeScript interfaces in `src/types/index.ts` (Message, Connection, Settings)
- [ ] T006 [P] Configure app.json: name, permissions (microphone, camera), iOS/Android settings

**Checkpoint**: Empty app runs on simulator, folder structure ready

---

## Phase 2: Foundational

**Purpose**: Core infrastructure required by all user stories

- [ ] T007 Create storage service in `src/services/storage.ts` (AsyncStorage helpers for messages, SecureStore for token)
- [ ] T008 [P] Create WebSocket service in `src/services/gateway.ts` (connect, disconnect, send, onMessage, connection state)
- [ ] T009 [P] Create useConversation hook in `src/hooks/useConversation.ts` (messages state, addMessage, persist/load)
- [ ] T010 Create root layout in `app/_layout.tsx` (providers, safe area)
- [ ] T011 [P] Create ConnectionStatus component in `src/components/ConnectionStatus.tsx` (connected/disconnected/connecting)

**Checkpoint**: App has storage, WebSocket skeleton, conversation state management

---

## Phase 3: User Story 1 - Voice Query (P1) 🎯 MVP

**Goal**: User can hold PTT, speak, see transcription, get agent response, hear TTS

**Independent Test**: Hardcode gateway URL, speak "hello", verify round-trip works

### Implementation

- [ ] T012 Create useSpeechRecognition hook in `src/hooks/useSpeechRecognition.ts`
  - startListening(), stopListening(), transcript, isListening, error
  - Request microphone permission
- [ ] T013 Create useSpeechSynthesis hook in `src/hooks/useSpeechSynthesis.ts`
  - speak(text), stop(), isSpeaking
  - Handle interruption (stop when new speech starts)
- [ ] T014 [P] Create ChatMessage component in `src/components/ChatMessage.tsx`
  - Bubble style (user left, agent right)
  - Timestamp, role indicator
- [ ] T015 [P] Create ChatList component in `src/components/ChatList.tsx`
  - FlatList with inverted scroll (newest at bottom)
  - Auto-scroll on new message
- [ ] T016 Create PTTButton component in `src/components/PTTButton.tsx`
  - Large, thumb-friendly button
  - onPressIn → start STT, onPressOut → stop STT
  - Haptic feedback on press
  - Visual states: idle, listening, processing
- [ ] T017 Create main chat screen in `app/(tabs)/index.tsx`
  - Integrate ChatList, PTTButton, ConnectionStatus
  - Wire up: PTT → STT → send to gateway → receive response → TTS
- [ ] T018 Implement message send/receive in gateway service
  - Send: `{ type: "message", content: text }`
  - Receive: parse response, call onMessage callback
- [ ] T019 Wire TTS to play automatically when agent message received
- [ ] T020 Implement TTS interruption: pressing PTT stops current TTS

**Checkpoint**: Full voice loop works with hardcoded gateway. User speaks → sees transcript → gets response → hears it.

---

## Phase 4: User Story 2 - QR Pairing (P2)

**Goal**: User scans QR code to connect to their gateway, token persists

**Independent Test**: Generate test QR, scan, verify connection and persistence

### Implementation

- [ ] T021 Create QR parsing utility in `src/services/qr.ts`
  - Parse QR data: extract gateway URL and token
  - Validate format
- [ ] T022 Create pairing screen in `app/pair.tsx`
  - Camera view with QR scanner overlay
  - Instructions text
  - On successful scan → parse → connect → navigate to main
- [ ] T023 Create useConnection hook in `src/hooks/useConnection.ts`
  - Load saved connection on app start
  - Save connection after successful pairing
  - Expose connect(), disconnect(), connectionState
- [ ] T024 Update root layout to check for saved connection
  - If no saved connection → show pairing screen
  - If saved connection → auto-connect and show main screen
- [ ] T025 Add "Disconnect" option (for re-pairing)
  - Clear saved token
  - Navigate to pairing screen

**Checkpoint**: Fresh install → scan QR → connected. Kill app → reopen → auto-connected.

---

## Phase 5: User Story 3 - Connection Recovery (P3)

**Goal**: Auto-reconnect on network changes, queue messages when offline

**Independent Test**: Toggle airplane mode, verify reconnect and queued message delivery

### Implementation

- [ ] T026 Add reconnection logic to gateway service
  - Detect disconnect (WebSocket onClose)
  - Exponential backoff retry (1s, 2s, 4s, max 30s)
  - Stop retry on explicit disconnect
- [ ] T027 Add network state listener
  - Use expo-network or NetInfo
  - Trigger reconnect attempt when network returns
- [ ] T028 Implement message queue in useConversation
  - If disconnected, mark message as "pending"
  - Store pending messages
  - On reconnect, send pending messages in order
- [ ] T029 Update ChatMessage to show pending/failed status
  - Pending: subtle indicator (clock icon or "sending...")
  - Failed: error indicator with retry option
- [ ] T030 Update ConnectionStatus to show reconnecting state
  - "Disconnected - Reconnecting..."

**Checkpoint**: Works through network interruptions. Messages queue and send on reconnect.

---

## Phase 6: User Story 4 - Voice Selection (P4)

**Goal**: User can choose TTS voice in settings

**Independent Test**: Open settings, change voice, verify TTS uses new voice

### Implementation

- [ ] T031 Create VoicePicker component in `src/components/VoicePicker.tsx`
  - List available voices from expo-speech
  - Preview button to hear each voice
  - Selection indicator
- [ ] T032 Create settings screen in `app/(tabs)/settings.tsx`
  - Voice selection (VoicePicker)
  - Connection info (gateway URL, connected status)
  - Disconnect button
  - App version
- [ ] T033 Add voice preference to storage service
  - Save selected voice ID
  - Load on app start
- [ ] T034 Update useSpeechSynthesis to use selected voice
  - Pass voice parameter to Speech.speak()
- [ ] T035 Create tab layout in `app/(tabs)/_layout.tsx`
  - Two tabs: Chat, Settings
  - Icons for each tab

**Checkpoint**: User can select voice, preference persists, TTS uses selected voice.

---

## Phase 7: Polish

**Purpose**: Final touches before shipping

- [ ] T036 [P] Add app icon and splash screen
- [ ] T037 [P] Add loading states and skeleton screens
- [ ] T038 [P] Add empty state for no messages yet
- [ ] T039 Handle edge cases from spec:
  - Empty transcription → "Didn't catch that"
  - Long speech (>60s) → stop and send
  - Volume zero → visual TTS indicator
- [ ] T040 [P] Add haptic feedback throughout (PTT press, message sent, error)
- [ ] T041 Error boundary and crash handling
- [ ] T042 Test on physical iOS device
- [ ] T043 Test on physical Android device
- [ ] T044 [P] Update README with setup and usage instructions

**Checkpoint**: App is polished, tested on real devices, ready for TestFlight/Play Store

---

## Dependencies

```
Phase 1 (Setup)
    ↓
Phase 2 (Foundational)
    ↓
    ├── Phase 3 (US1: Voice Query) ← MVP COMPLETE HERE
    │       ↓
    ├── Phase 4 (US2: QR Pairing)
    │       ↓
    ├── Phase 5 (US3: Connection Recovery)
    │       ↓
    └── Phase 6 (US4: Voice Selection)
            ↓
        Phase 7 (Polish)
```

**MVP = Phases 1-3 complete** (hardcoded gateway, but full voice loop works)

---

## Estimated Task Count

| Phase | Tasks | Parallel |
|-------|-------|----------|
| Setup | 6 | 4 |
| Foundational | 5 | 3 |
| US1 Voice Query | 9 | 2 |
| US2 QR Pairing | 5 | 0 |
| US3 Connection Recovery | 5 | 0 |
| US4 Voice Selection | 5 | 0 |
| Polish | 9 | 5 |
| **Total** | **44** | **14** |
