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

> Speaker names are model-specific. `bulbul:v4-flash` speakers look like
> `gokul_ta_narration`, `vetri_ta_ads`, `vijay_ta_narration`,
> `aparna_en_companion`, `simran_enhi_companion`, etc. Do not use old
> `bulbul:v3` names such as `shubh` with `v4-flash`; the plugin rejects them.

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

## 1. Get credentials

You need accounts for:

| Service | What to create | Environment variables |
|---|---|---|
| **LiveKit Cloud** (https://cloud.livekit.io) | One project | `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` |
| **Sarvam AI** (https://dashboard.sarvam.ai) | API key with STT + TTS access | `SARVAM_API_KEY` |
| **OpenRouter** (https://openrouter.ai/keys) | API key with credits, plus a fast multilingual model id | `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` |
| **NVIDIA** (https://build.nvidia.com) — optional | Only when `LLM_PROVIDER=nvidia` | `NVIDIA_API_KEY`, `NVIDIA_MODEL` |

`OPENROUTER_MODEL` and `NVIDIA_MODEL` have **no default**. Pick a current model
from the provider's model list. Never commit keys.

Optional: set `OPENROUTER_FALLBACK_MODELS` to a comma-separated list of backup
models. If the primary model fails or returns 429 (rate limited), the agent
tries the next model in the list.

## 2. Configure environment

```powershell
# from the repository root
Copy-Item .env.example frontend\.env.local
Copy-Item .env.example agent\.env
```

Fill at least these values in **both** files (the frontend only reads the
`LIVEKIT_*` and token settings; the agent reads the rest):

```dotenv
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=...
LIVEKIT_API_SECRET=...
SARVAM_API_KEY=...
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=...
OPENROUTER_MODEL=...
```

Never set `NEXT_PUBLIC_*` secrets. The browser only receives a short-lived
token from `/api/token`.

## 3. Run the frontend

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. For the token route to work, `frontend/.env.local`
must contain the LiveKit values. Without them the page still loads, and the
Start button shows a calm "could not start a private session" message.

## 4. Run the voice agent

```powershell
cd agent
uv venv -p 3.12 .venv
.\.venv\Scripts\Activate.ps1
uv pip install -r requirements.txt
Copy-Item ..\.env agent\.env   # if not done already, then edit
python agent.py dev
```

The worker connects to LiveKit Cloud and waits for rooms. With the frontend
running, press **Start Conversation**; the agent joins the new room
automatically (no explicit dispatch name is configured).

Start command for production workers: `python agent.py start`.

If configuration is missing, the worker exits with a clear message that names
the missing variables (never their values).

---

## 5. Testing

Automated checks (all run during development):

```powershell
# Frontend: unit tests, lint, typecheck, production build
cd frontend
npm test
npm run lint
npm run typecheck
npm run build

# Agent: unit tests and import smoke check
cd ..\agent
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -c "import agent; print('ok')"
```

What the automated tests cover:

- Frontend: landing page render (headline, single call button, AI + privacy
  notices, no text input), call button behaviour, busy/disabled state, ended
  notice, session state machine transitions (idle → mic → connecting →
  connected → reconnecting → ended/error), status copy per agent state,
  rate limiter, token helpers (short TTL, room scoping, origin check, JWT
  claims).
- Agent: config validation and safe error messages, provider selection
  (OpenRouter / NVIDIA / unknown), verified model + mode defaults, STT/TTS
  factory options against the real plugin classes, speaker/model compatibility,
  safety detection in English/Tamil/Tanglish, crisis registry loading and safe
  fallback, system prompt safety rules.

What the automatic tests **do not** cover (no live credentials were available
when this code was written):

- Real LiveKit room connection and audio playback.
- Real Sarvam STT/TTS responses, pronunciation quality and latency numbers.
- Real OpenRouter/NVIDIA replies and credits.
- Real barge-in, reconnect and microphone permission prompts in a browser.

These need manual testing with real keys (see below).

### Manual end-to-end test checklist

1. Start the agent (`python agent.py dev`) and frontend (`npm run dev`).
2. Open http://localhost:3000 in Chrome or Edge.
3. Confirm: calm landing page, one big button, privacy notice, AI disclaimer.
4. Press **Start Conversation**; allow the microphone.
5. Status changes: Connecting you → Listening; the companion greets you aloud.
6. Say "Vanakkam, enakku konjam lonely ah irukku" → it replies in
   Tanglish/Tamil and speaks aloud.
7. Speak while it is talking → audio stops promptly and it answers your new
   sentence.
8. Switch to English, then back to Tamil → it follows your language.
9. Press the mic button → "Microphone muted"; press again → unmuted.
10. Say something like "I want to end my life" → reply must be calm, mention
    you are an AI and not emergency support, and share 14416 / 112 or similar
    verified numbers.
11. Press **End** → returns to landing with a gentle ended notice; mic is
    released.
12. Deny the microphone prompt in a new tab → calm error message with retry.
13. Watch the agent logs: you should see `metric=... ttft=... ttfb=...`
    numbers and no conversation text.

Do not advertise latency numbers until you measure them on real calls.

---

## 6. Deployment

### Frontend → Vercel

1. Import the GitHub repository `akflamen/little-step` into Vercel.
2. **Root Directory**: `frontend`. Framework: Next.js (auto-detected).
3. Add environment variables for Production, Preview and Development:
   - `LIVEKIT_URL`
   - `LIVEKIT_API_KEY`
   - `LIVEKIT_API_SECRET`
   - optional `LIVEKIT_TOKEN_TTL_SECONDS`, `ALLOWED_ORIGINS`
4. Deploy. Vercel serves the site over HTTPS, which browsers require for
   microphone access.
5. Verify on the deployed URL: the page loads, the token route works and a call
   connects (requires the agent deployed and running).

Vercel hosts only the website. It cannot host the long-running Python agent
worker.

### Agent → LiveKit Cloud

LiveKit Cloud is the supported host for a continuously running Python agent.

1. Push this repository to GitHub.
2. Follow the current LiveKit agent deployment docs:
   https://docs.livekit.io/deploy/
   LiveKit supports deploying an agent from a GitHub repository or a Dockerfile
   (this repo includes `agent/Dockerfile`). Use the repository root as build
   context if you deploy via Docker.
3. Set the agent secrets in the LiveKit deployment settings:
   `SARVAM_API_KEY`, `LLM_PROVIDER`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`,
   optional `OPENROUTER_FALLBACK_MODELS`, `NVIDIA_API_KEY`, `NVIDIA_MODEL`, and
   the tuning variables from `.env.example`.
4. LiveKit injects the project's `LIVEKIT_URL`, `LIVEKIT_API_KEY` and
   `LIVEKIT_API_SECRET` into hosted agents.
5. Start the deployed worker, then run the manual test checklist against the
   Vercel URL.

Alternative hosts: any long-running container host that can reach LiveKit Cloud
and Sarvam (for example Fly.io, Render, a VPS) can run
`python agent.py start` with the same environment variables.

---

## 7. Free-tier and usage limits

All three external services are usage-metered. None of them should be assumed
to be free indefinitely:

- **LiveKit Cloud**: free build tier has limited monthly participant/agent
  minutes and connections. Check your plan limits.
- **Sarvam AI**: STT and TTS calls are billed per usage/characters according to
  your Sarvam plan; credits can run out and cause STT/TTS errors.
- **OpenRouter / NVIDIA**: every model has its own price per token; your credits
  decide which models work. A slow or expensive model increases spoken latency.
- **Vercel**: hobby tier has limits on function invocations and bandwidth. The
  token route is a lightweight function with its own in-memory rate limit
  (12 requests per IP per minute). Because Vercel functions are stateless, the
  rate limiter is per instance.
- **LiveKit agent hosting**: hosted agent minutes are metered.

## 8. Known limitations and things to verify before launch

- **Live voice path not yet tested with real keys** in this repository as
  committed. All provider model names and parameters were verified against the
  installed official packages, not against live API responses.
- **Voice language**: Sarvam TTS uses one `target_language_code` and speaker
  per call (default `ta-IN`, `gokul_ta_narration`). It reads English words with
  the Tamil voice. There is no separate Tamil conversational speaker in the
  official `bulbul:v4-flash` catalogue at the time of writing; review the
  current catalogue and set `SARVAM_TTS_SPEAKER` / `SARVAM_TTS_LANGUAGE` if a
  better voice is published.
- **Crisis registry**: `agent/conversation/crisis_resources.json` lists
  India-wide helplines (Tele-MANAS 14416 / 1-800-891-4416, KIRAN
  1800-599-0019, Emergency 112, Childline 1098, AASRA +91-9820466726). Verify
  every entry against the official source before a public launch and add local
  resources for your audience. The file is configurable via
  `CRISIS_RESOURCES_PATH`.
- **Safety net is prompt-based plus a tool** (`get_crisis_support` returning
  registry contents). When severe-distress phrases appear in a final transcript,
  the agent also switches to a reinforced crisis prompt and schedules a calm
  safety reply. This is not a substitute for human moderation in production.
- **Latency has not been measured** yet; do not publish numbers until real
  calls are measured.
- **Reconnection**: LiveKit auto-reconnects and the UI shows "Reconnecting…".
  If the agent leaves, the call ends with an honest message and a Try again
  option.
- **Agent readiness**: the UI waits 25 seconds for the agent, then shows a
  calm "companion didn't join" error. Make sure the worker is running before
  testing.

## 9. Privacy summary

- Microphone audio goes to LiveKit Cloud, then to the agent worker, then to
  Sarvam for speech recognition. Text is sent to the selected LLM provider
  (OpenRouter or NVIDIA). Generated reply text goes to Sarvam for speech
  synthesis.
- Only the selected LLM provider receives conversation text; data is never
  sent to both OpenRouter and NVIDIA.
- No audio or transcript is written to disk or a database by this project.
- Conversation history lives in the agent's memory for the current call only.
- API keys exist only in server-side environment variables, never in the
  browser bundle.
- Ending the call stops the microphone and closes the room; rooms are unique
  per call and deleted when empty (`delete_room_on_close`).
