# AGENTS.md — REAL-TIME VOICE COMPANION

## 1. YOUR MISSION

You are the autonomous lead software engineer responsible for completing this entire hackathon project.

Your task is to build a production-minded, real-time AI voice companion website designed for people experiencing loneliness, anxiety, emotional distress, or difficult moments.

This is NOT a chatbot website.

This is NOT a dashboard.

This is NOT a website with a microphone attached to a text chatbot.

**The AI voice agent is the entire product.**

A visitor opens the website, sees a calm landing page with one prominent call button, presses it, grants microphone permission, and starts speaking directly with the AI.

The conversation must feel natural, responsive, supportive, and human-friendly without pretending that the AI is human or a professional therapist.

Your goal is to deliver a complete, working, deployed application, not just a prototype UI.

---

## 2. AUTONOMOUS EXECUTION RULES

Operate in continuous execution mode.

Do not stop after planning.
Do not stop after creating the frontend.
Do not stop after implementing a mock voice interface.
Do not stop after connecting only one API.
Do not ask me to approve every implementation decision.

Follow this cycle:

1. Inspect the entire existing repository.
2. Understand its architecture and existing functionality.
3. Create an implementation plan.
4. Implement the complete application.
5. Install required dependencies.
6. Integrate all external services.
7. Run the application.
8. Test every important feature.
9. Diagnose and fix errors.
10. Repeat testing until acceptance criteria are satisfied.
11. Prepare deployment configuration.
12. Document remaining user-required credentials and deployment steps.

Make reasonable technical decisions independently.

If a dependency or API changes, consult its latest official documentation and adapt the implementation.

Never invent API methods, endpoints, model names, SDK capabilities, or deployment configurations.

Never pretend that an integration works without testing it.

Do not overwrite unrelated existing work or remove working functionality without a technical reason.

If a required external API key is unavailable, implement the integration, validate everything possible, and clearly identify the exact credential needed for live testing. Do not fabricate successful API responses.

Do not run an infinite process or blindly repeat failed operations. Use bounded retries and meaningful error handling.

---

## 3. PRODUCT EXPERIENCE

### Landing page

The landing page must be extremely minimal.

It should contain:

- A calm, welcoming headline.
- One short supportive description.
- One large Start Conversation button.
- A subtle privacy notice.
- A small indication that this is an AI companion, not a human therapist.

No:
- Dashboard.
- Login requirement for the first conversation.
- Chat window.
- Text input.
- Product feature grids.
- Unnecessary navigation.
- Complicated onboarding.
- Decorative animations that distract from the experience.

Visual direction:

- Minimalist.
- Calm and welcoming.
- Soft natural colours.
- Excellent typography.
- Responsive design.
- Accessible contrast.
- Smooth but subtle transitions.

### During a conversation

After clicking the button:

1. Request microphone permission.
2. Connect the browser to a LiveKit room.
3. Start the AI agent.
4. Display a simple connection state.
5. Display a minimal listening/speaking indicator.
6. Provide mute and end-call controls.
7. Handle disconnection and reconnection.
8. Allow the user to interrupt the AI.

The landing page must remain minimal. Necessary call controls should only appear during the conversation.

Important: This is a browser-based voice conversation, not a PSTN telephone call.

---

## 4. COMPLETE TECHNOLOGY STACK

Use this architecture unless repository inspection reveals a concrete technical incompatibility.

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- LiveKit React Components
- LiveKit Client SDK
- WebRTC

Official documentation:

https://nextjs.org/docs

https://tailwindcss.com/docs

https://docs.livekit.io/intro/basics/connect/

### Backend and agent

- Python 3.11+
- LiveKit Agents framework
- Async programming
- LiveKit Cloud
- WebSocket integrations where required

Documentation:

https://docs.livekit.io/agents/

https://docs.livekit.io/agents/quickstarts/

### Speech recognition — AI EARS

Primary provider: Sarvam AI.

Model: `saaras:v4`

Requirements:

- Real-time speech recognition.
- Automatic language detection.
- Tamil recognition.
- English recognition.
- Code-mixed speech.
- Partial transcripts.
- Proper handling of speech interruptions.
- Low-latency audio processing.

Prefer Sarvam's Realtime Streaming API for new implementations.

Documentation:

https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview

https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/streaming-api

https://docs.sarvam.ai/api/api-guides-tutorials/models/saaras

Use the appropriate output mode for mixed-language recognition. Evaluate `codemix` and other supported modes rather than assuming one mode is always optimal.

### LLM — AI BRAIN

Primary provider: OpenRouter.

Requirements:

- Streaming chat completions.
- Conversation context.
- System instructions.
- Low-latency model selection.
- Token streaming.
- Error and timeout handling.

Documentation:

https://openrouter.ai/docs

Alternative provider: NVIDIA API.

Implement a provider abstraction so the LLM can be changed through environment configuration without rewriting the agent.

Do not automatically send sensitive conversation data to multiple providers.

Do not select a model based solely on its advertised intelligence. Benchmark latency, output quality, language handling and available credits.

### Text-to-speech — AI VOICE

Primary provider: Sarvam AI.

Model: `bulbul:v4-flash`

Requirements:

- Tamil speech.
- English speech.
- Tanglish/code-mixed speech.
- Natural conversational delivery.
- Streaming audio generation.
- Low first-audio latency.
- Appropriate pauses and sentence boundaries.
- Consistent voice during a conversation.

Prefer the Sarvam WebSocket TTS endpoint because the LLM generates text progressively.

Documentation:

https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/overview

https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/best-practices

https://docs.sarvam.ai/api/api-guides-tutorials/models

Use the latest supported speaker identifiers from the official voice catalogue. Do not invent speaker names.

For code-mixed output, preserve the appropriate scripts for Tamil and English words. Test real Tanglish examples.

### Hosting

Website:

Vercel

https://vercel.com/docs

Voice infrastructure:

LiveKit Cloud

https://docs.livekit.io/deploy/

Use the supported LiveKit deployment method for the Python agent.

Do not assume Vercel can host a continuously running Python voice-agent worker.

---

## 5. CORE VOICE ARCHITECTURE

Implement the following pipeline:

BROWSER MICROPHONE
        |
        v
LIVEKIT WEBRTC
        |
        v
LIVEKIT PYTHON AGENT
        |
        v
SARVAM SAARAS V4
        |
        v
PARTIAL TRANSCRIPT
        |
        v
OPENROUTER LLM STREAM
        |
        v
TEXT CHUNK BUFFER
        |
        v
SARVAM BULBUL V4 FLASH
        |
        v
STREAMING AUDIO
        |
        v
LIVEKIT AUDIO OUTPUT
        |
        v
BROWSER SPEAKER

The pipeline must support simultaneous processing where technically appropriate.

Do not wait for the complete LLM response before starting TTS.

Use sensible text chunking:
- Avoid sending incomplete words.
- Prefer sentence or natural phrase boundaries.
- Do not create extremely long buffering delays.
- Preserve the order of generated speech.
- Avoid overlapping audio chunks.

Use official LiveKit abstractions where compatible.

If the required Sarvam streaming integration is not directly supported by the current LiveKit plugin ecosystem, implement a proper provider adapter using the official Sarvam API.

Do not silently replace streaming with a slow REST request.

---

## 6. CONVERSATION QUALITY

This is the most important part of the project.

The AI must:

- Listen naturally.
- Understand incomplete sentences.
- Handle pauses.
- Understand conversational context.
- Remember relevant information within the current session.
- Avoid repeatedly asking the same questions.
- Avoid robotic, repetitive responses.
- Respond in the language the user naturally uses.
- Handle Tamil-English switching.
- Avoid unnecessarily long answers.
- Use natural conversational pacing.

### Language behaviour

Primary language requirements:

1. Tamil.
2. Tanglish.
3. English.

Support other Sarvam-supported Indian languages where practical.

The user must not have to manually select a language before speaking.

Detect language from the conversation and adapt naturally.

Test examples such as:

- Tamil followed by English.
- English followed by Tamil.
- Tanglish with technical terms.
- A full Tamil conversation.
- A full English conversation.
- Switching languages in consecutive sentences.

Do not assume that speech recognition accuracy guarantees equally natural TTS pronunciation. Test both independently.

---

## 7. INTERRUPTION HANDLING — CRITICAL

Implement proper barge-in.

Example:

AI: "I understand what you are saying, and perhaps—"

USER: "Actually, that's not what I meant."

Expected behaviour:

1. Detect the user's new speech.
2. Stop the currently playing AI audio promptly.
3. Cancel or invalidate the old response.
4. Process the new speech.
5. Update the conversation context.
6. Generate a new response.
7. Resume speaking naturally.

Never allow an old queued response to continue playing after the user interrupts.

Use LiveKit-supported voice activity detection and interruption mechanisms.

Handle echo and accidental self-interruption carefully.

---

## 8. AI PERSONALITY AND SYSTEM PROMPT

The AI should be a calm, supportive conversational companion.

Personality:

- Warm.
- Patient.
- Respectful.
- Non-judgmental.
- Conversational.
- Emotionally considerate.
- Honest about being AI.

Conversation guidelines:

- Listen before responding.
- Do not immediately jump into advice.
- Do not force positivity.
- Do not dismiss someone's feelings.
- Do not make every conversation sound like a therapy session.
- Ask one natural follow-up question when appropriate.
- Keep spoken responses reasonably short.
- Allow silence and pauses.
- Never pressure someone to continue talking.
- Respect when the user wants to end the conversation.

The AI must never:

- Claim to be a human.
- Claim to be a licensed therapist.
- Diagnose mental health conditions.
- Promise recovery or guaranteed outcomes.
- Encourage emotional dependence on the AI.
- Tell someone to avoid friends, family, professionals or other human support.
- Present itself as a replacement for professional care.

### Safety behaviour

If a person expresses severe distress or possible immediate danger:

1. Respond calmly and take the concern seriously.
2. Do not shame, judge or argue.
3. Encourage reaching out to a trusted person.
4. If there may be immediate danger, encourage contacting local emergency services or going to an appropriate emergency service.
5. Provide verified, location-appropriate crisis resources when available.
6. If the person is a minor, encourage involving a trusted adult.
7. Never imply that continuing the AI conversation is sufficient emergency support.

Do not provide harmful instructions or graphic descriptions.

Do not invent crisis telephone numbers or local services.

Create a configurable, verified crisis-resource registry.

### Privacy and consent

- Clearly identify the service as AI.
- Explain that microphone access is required.
- Disclose any audio or transcript processing by third-party providers.
- Do not store raw audio by default.
- Do not store transcripts by default.
- Avoid logging sensitive conversation content.
- Keep API keys exclusively on the server.
- Provide clear consent and privacy information.
- Make ending the conversation easy.
- Follow applicable privacy and child-safety requirements.

---

## 9. SECURITY

Implement:

- Environment-based secrets.
- Server-side API integrations.
- Secure LiveKit token generation.
- Short-lived access tokens.
- Origin and request validation.
- Rate limiting.
- Input validation.
- Safe error messages.
- No API keys in browser bundles.
- No hardcoded credentials.
- No sensitive conversation logging.

Create `.env.example`.

Expected configuration:

LIVEKIT_URL=
LIVEKIT_API_KEY=
LIVEKIT_API_SECRET=

SARVAM_API_KEY=

OPENROUTER_API_KEY=
OPENROUTER_MODEL=

NVIDIA_API_KEY=
LLM_PROVIDER=openrouter

Never put actual credentials in GitHub.

---

## 10. ERROR HANDLING AND RELIABILITY

Handle:

- Microphone permission denied.
- No microphone available.
- Browser audio restrictions.
- LiveKit connection failures.
- Agent unavailable.
- STT timeout.
- LLM timeout.
- TTS timeout.
- WebSocket disconnection.
- Empty transcription.
- Unsupported language.
- API rate limits.
- Insufficient API credits.
- Interrupted generation.
- Unexpected browser refresh.

Show simple, reassuring error messages.

Provide retry functionality.

Do not expose technical stack traces to users.

Never fake a successful call when the AI agent is disconnected.

---

## 11. TESTING REQUIREMENTS

Create tests for:

### Website
- Landing page rendering.
- Call button.
- Microphone permission.
- Connecting state.
- Speaking state.
- Listening state.
- Ending a call.

### Voice agent
- Successful LiveKit session.
- Speech recognition.
- LLM streaming.
- TTS streaming.
- Correct audio playback.
- Barge-in.
- Session cleanup.

### Language
- Tamil.
- Tanglish.
- English.
- Mixed-language sentences.
- Language switching.

### Reliability
- API timeout.
- Invalid API key.
- Agent disconnection.
- Reconnection.
- Empty transcript.
- Interrupted LLM generation.

Measure:

- Time from user finishing a phrase to first AI audio.
- STT finalization delay.
- LLM first-token latency.
- TTS first-audio latency.
- End-to-end response latency.

Do not advertise a latency target until it has been measured under realistic conditions.

---

## 12. PROJECT STRUCTURE

Use a clean architecture similar to:

project/
|
|-- frontend/
|   |-- app/
|   |-- components/
|   |-- hooks/
|   |-- lib/
|   |-- public/
|   |-- package.json
|
|-- agent/
|   |-- agent.py
|   |-- providers/
|   |   |-- sarvam_stt.py
|   |   |-- sarvam_tts.py
|   |   |-- llm_provider.py
|   |-- conversation/
|   |   |-- personality.py
|   |   |-- safety.py
|   |-- config.py
|   |-- requirements.txt
|
|-- tests/
|-- .env.example
|-- .gitignore
|-- README.md
|-- AGENTS.md

Adapt the structure if the existing repository has a better established architecture.

Do not create unnecessary abstractions.

---

## 13. DEPLOYMENT

Deploy the frontend to Vercel.

Deploy the Python agent using LiveKit Cloud's supported deployment workflow.

Configure environment variables securely.

Verify:

- Website loads publicly.
- HTTPS works.
- Microphone permissions work.
- Browser connects to LiveKit.
- Agent joins the session.
- STT works.
- LLM works.
- TTS works.
- User can interrupt the agent.
- Session ends correctly.

Do not report deployment success until the deployed application has been tested.

Free-tier limitations must be documented. Do not assume that all external API usage or hosting is permanently free.

---

## 14. FINAL ACCEPTANCE CRITERIA

The project is not complete until:

[ ] Minimal landing page works.

[ ] Single call button works.

[ ] Microphone access works.

[ ] LiveKit connection works.

[ ] Python agent joins successfully.

[ ] Sarvam STT is integrated.

[ ] OpenRouter LLM is integrated.

[ ] NVIDIA alternative is configurable.

[ ] Sarvam streaming TTS is integrated.

[ ] Tamil speech recognition works.

[ ] Tanglish speech recognition works.

[ ] English speech recognition works.

[ ] Mixed-language conversations are tested.

[ ] AI starts speaking before the complete answer is generated.

[ ] AI audio plays without major gaps.

[ ] User can interrupt the AI.

[ ] Conversation context is maintained.

[ ] Safety behaviour is implemented.

[ ] Privacy protections are implemented.

[ ] Errors are handled.

[ ] Tests pass.

[ ] Deployment configuration is ready.

[ ] README contains complete setup instructions.

[ ] Remaining credentials and manual deployment steps are documented.

---

## 15. FINAL WORKING RULE

Do not optimize for the appearance of progress.

Optimize for a working voice conversation.

The most important deliverable is this:

A person opens the website, presses one button, speaks naturally in Tamil, Tanglish or English, and receives a fast, natural, context-aware spoken response.

Build that experience end to end.

Start by inspecting the repository. Then execute the complete implementation plan without waiting for additional approval.

**Your final response must report:**
1. What was implemented.
2. What was actually tested.
3. What works.
4. What remains blocked.
5. Required environment variables.
6. Exact deployment instructions.
7. Any paid service or usage limitations.

Never claim something works if it has not been verified.

## 16. MANDATORY GIT VERSION CONTROL — AUTONOMOUS COMMIT AND PUSH

Git version control is mandatory throughout this project. The hackathon requires development progress to be recorded through commits pushed to the configured GitHub repository.

**The AI development agent is responsible for committing and pushing completed, AI-tested phases. The human developer does not need to perform routine Git operations.**

### Initial repository setup

1. Inspect the existing repository, current branch, remotes and working tree.
2. Preserve all existing commit history and unrelated user changes.
3. If the directory is not yet a Git repository, initialize Git only when appropriate.
4. Do not create a GitHub repository or add/change a remote without the user's authorization.
5. If GitHub authentication, remote setup or permissions are missing, explain the exact blocker and provide the commands the user needs to run.
6. Never print credentials, tokens or secret values.

### Required commit workflow for every phase

After implementing a phase and completing its relevant automated checks:

1. Run `git status --short` and inspect the current branch and remote.
2. Review the complete intended changes with `git diff` and, where relevant, `git diff --staged`.
3. Run the tests, build, type checks, lint checks and other validation relevant to that phase.
4. Fix failures and rerun the affected checks. Do not commit a phase with known failing required checks unless the failure is clearly an unrelated pre-existing issue; document that issue and isolate the commit.
5. Check for API keys, access tokens, passwords, private keys, `.env` files, personal data and other secrets. Ensure sensitive files are ignored.
6. Stage only files belonging to the completed phase. Do not blindly stage unrelated user changes.
7. Create a descriptive commit using the conventional commit style.
8. Push the commit to the already configured and authorized remote.
9. Verify the push succeeded by checking the command result and remote tracking state. Do not claim that a push succeeded without evidence.
10. Report the commit hash, commit message, branch and push result to the user.

### Phase gate

After the AI has committed and pushed a phase, provide the human developer with:

- What was implemented.
- Actual automated test results.
- The exact Windows PowerShell commands for manual testing.
- What the expected result should look like.
- The files changed.
- Commit hash and push status.
- Any limitations or known issues.

Then stop and wait for the human developer's manual test result before starting the next phase.

The human developer may reply:

- `PASS` — manual test passed; continue to the next phase.
- `FAIL` — investigate, fix, retest, then create and push a follow-up fix commit.
- `SKIP` — explain the risk and wait for explicit permission to proceed without the manual test.
- `CHANGE` — implement the requested change, retest, and commit/push the resulting changes.

A phase may be committed after its AI checks pass, but it must not be described as fully human-verified until the user confirms the manual test.

### Commit message examples

- `chore: initialize project foundation`
- `feat: create minimal landing page`
- `feat: integrate LiveKit voice connection`
- `feat: add Sarvam speech recognition`
- `feat: implement streaming LLM responses`
- `feat: integrate streaming text to speech`
- `fix: handle interrupted voice responses`
- `test: add voice pipeline integration tests`
- `docs: update deployment instructions`

Create commits for meaningful milestones. Do not create empty or meaningless commits merely to increase commit count.

### Git safety restrictions

- Never commit secrets or credentials.
- Never use `git push --force` or rewrite/delete existing history.
- Never run destructive commands such as `git reset --hard`, `git clean -fd`, or mass file deletion unless the user explicitly authorizes the exact action after being told what will be lost.
- Never amend or replace an existing commit unless explicitly authorized.
- Never overwrite unrelated user changes.
- Do not push to a protected branch if repository policy requires a pull request; report the requirement and prepare the branch instead.
- If authentication, network, branch protection or remote configuration prevents pushing, keep the safe local commit and report the exact blocker. Do not repeatedly retry indefinitely.
- If the working tree contains unrelated user changes, leave them untouched and do not include them in the phase commit.

### Final Git verification

Before declaring the project complete:

1. Check `git status`.
2. Confirm all intended project changes are committed.
3. Confirm the latest commits are present on the remote.
4. Confirm the correct branch is being used.
5. Provide the repository URL, branch and concise commit history summary.

**Git version control is a continuous autonomous responsibility. Do not ask the human developer to perform routine commits or pushes when the configured repository credentials permit the agent to do so.**
