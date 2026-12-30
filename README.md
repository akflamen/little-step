# Little Step 🌿

A calm, real-time AI **voice companion** for moments that feel heavy.

Open the site, press **Start Conversation**, allow the microphone, and talk
naturally in **Tamil, Tanglish or English**. You can interrupt the companion at
any time by speaking.

Little Step is honest about what it is: an AI voice companion, not a human and
not a therapist. It does not diagnose, does not promise recovery and does not
replace professional care. If someone may be in danger, it encourages them to
reach a trusted person and gives verified helpline numbers from a configurable
registry.

---

## How it works

```
Browser microphone
      │  WebRTC
      ▼
LiveKit Cloud room  ──────────────►  LiveKit Python agent (worker)
                                          │
                                          ├─► Sarvam saaras:v4  (realtime STT, auto language, codemix)
                                          │        │ partial + final transcripts
                                          │        ▼
                                          ├─► LLM stream (OpenRouter, or NVIDIA) 
                                          │        │ streamed text
                                          │        ▼
                                          ├─► Sarvam bulbul:v4-flash (WebSocket streaming TTS)
                                          │        │ audio frames
                                          ▼        ▼
                                    LiveKit audio ─► Browser speaker
```

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4,
  `@livekit/components-react`, `livekit-client`. Server route `/api/token`
  issues short-lived LiveKit tokens. Secrets never reach the browser.
- **Agent**: Python 3.12+, LiveKit Agents 1.9.7 with the official
  `livekit-plugins-sarvam` provider (STT + TTS) and `livekit-plugins-openai`
  pointed at OpenRouter or NVIDIA.
- **Barge-in**: `AgentSession` with Silero VAD interruptions
  (`allow_interruptions`, `min_interruption_duration`,
  `false_interruption_timeout`, `resume_false_interruption`). Sarvam STT handles
  server-side turn detection.
- **Streaming**: replies are spoken while the LLM is still writing. The Sarvam
  plugin tokenizes streamed text by sentence over its WebSocket TTS endpoint.
- **Privacy**: no raw audio is stored. No transcripts are stored. Transcript
  logging is off by default (`LOG_TRANSCRIPTS=false`). Latency logs contain
  numbers only.

Verified against the installed packages (`livekit-plugins-sarvam 1.9.7`):

| Part | Model | Notes |
|---|---|---|
| Ears | `saaras:v4` via `sarvam.STTRealtime` | `language=auto`, `mode=codemix`, `endpointing=vad`, `sample_rate=16000`. Modes: `transcribe`, `translate`, `verbatim`, `translit`, `codemix`. |
| Brain | OpenRouter (default) or NVIDIA | OpenAI-compatible streaming chat completions. |
| Voice | `bulbul:v4-flash` via `sarvam.TTS` | Streaming WebSocket TTS. Default voice `gokul_ta_narration` (Tamil, conversational narration) from the official v4-flash speaker catalogue. |


---

## Repository layout

```
.
├── frontend/                 Next.js app (deploy to Vercel)
│   ├── src/app/              page, layout, /api/token route
│   ├── src/components/       Companion, Landing, CallScreen, icons
│   ├── src/hooks/            useVoiceSession
│   ├── src/lib/              session state machine, token helpers, rate limit, status copy
│   └── src/**/__tests__/     Vitest tests
├── agent/                    Python voice agent (LiveKit Cloud or any worker host)
│   ├── agent.py              entrypoint, agent, barge-in session, safety hooks
│   ├── config.py             environment configuration
│   ├── providers/            sarvam_stt.py, sarvam_tts.py, llm_provider.py
│   ├── conversation/         personality.py, safety.py, crisis_resources.json
│   ├── tests/                pytest unit tests
│   ├── requirements.txt
│   ├── Dockerfile
│   └── pytest.ini
├── .env.example              all required variables (copy, never commit real values)
├── .gitignore
├── AGENTS.md
├── RULES.md
└── README.md
```

---
