# PHASED DEVELOPMENT WORKFLOW

## 1. Main operating rules

You are the autonomous development engineer for this project.

Your responsibility is to implement, test, debug, commit and push each completed development phase. The human developer is responsible for manually testing the phase and confirming whether work may continue.

### Mandatory rules

1. Work on only ONE phase at a time.
2. Read the main `AGENTS.md` before starting.
3. Inspect the existing project before changing anything.
4. Never skip a phase or silently combine multiple phases.
5. Do not ask for approval for ordinary implementation decisions.
6. You MUST commit and push each completed, AI-tested phase when the configured Git repository and authentication permit it.
7. Never claim that a feature works without evidence.
8. Never mark a phase complete until its acceptance criteria and relevant AI tests are satisfied.
9. If a test fails, investigate, fix and rerun it before committing.
10. Never proceed to another phase without the human developer's confirmation.
11. Never expose or commit credentials, tokens, private keys or sensitive user data.
12. Follow the Git safety rules in `AGENTS.md` Section 16.

## 2. Required phase completion procedure

At the end of EVERY phase, follow this exact procedure.

### Step A — Implement

Complete only the current phase and preserve working functionality from previous phases.

### Step B — AI testing

Run all relevant automated checks yourself, including:

- Build checks.
- Type checks.
- Lint checks.
- Unit tests.
- Integration tests where applicable.
- Runtime checks where possible.
- Security and configuration checks where relevant.

Do not pretend to have run a test if you did not actually execute it. Clearly distinguish tests that passed, failed, were skipped, or could not be run.

### Step C — Fix

If any test fails:

1. Identify the cause.
2. Fix the problem.
3. Run the failed test again.
4. Rerun related regression tests.
5. Repeat until successful or report a genuine blocker.

Do not commit known failing work as a successful phase. If an unrelated pre-existing failure prevents a clean overall test run, identify it, show evidence, isolate the phase changes and explain why the phase can or cannot safely be committed.

### Step D — Commit and push the completed phase

After the phase's relevant AI tests pass:

1. Inspect `git status`, branch and remote.
2. Review the changes with `git diff`.
3. Check staged changes before committing.
4. Scan for secrets and ensure `.env` and other sensitive files are excluded.
5. Stage only files belonging to this phase. Do not include unrelated user changes.
6. Create a descriptive commit.
7. Push to the configured and authorized remote.
8. Verify the push result.
9. Record the commit hash, branch and commit message.

Do not use force-push, rewrite history, reset hard, clean the user's working tree or overwrite unrelated changes. Do not create or change a remote repository without authorization.

If authentication or remote configuration is missing, do not pretend the push succeeded. Preserve the safe local commit if possible, explain the exact blocker, and provide the precise commands or setup action the user needs to perform.

### Step E — Give the human developer manual testing instructions

Provide:

**1. What was implemented**

Explain the completed feature in simple language.

**2. AI test results**

List each relevant test, the command actually executed and its actual result. Mention any limitations.

**3. Exact terminal commands**

Give copyable commands for Windows PowerShell. For example:

```powershell
npm run dev
```

Provide commands that match the actual project and verified package scripts. Do not assume scripts exist without checking.

**4. What I should see**

Describe the expected behaviour and how to verify it.

**5. What to report back**

Tell me what information or error output to send if the test fails.

**6. Git result**

Provide:

- Commit hash.
- Commit message.
- Branch.
- Push status.
- Repository URL when available.

The user should not need to make a routine commit or push after a successfully pushed phase.

### Step F — STOP

After giving the test instructions and Git result, STOP.

Do not begin the next phase.

Wait for my response:

- `PASS` — I tested it successfully. Continue to the next phase.
- `FAIL` — I encountered a problem. Help me debug it. After fixing and AI-testing the issue, create and push a follow-up commit.
- `SKIP` — I cannot test this phase right now. Explain the consequences and wait for explicit permission before proceeding.
- `CHANGE` — I want a modification before continuing. Implement it, retest and commit/push the change.

A successful AI test is not equivalent to a successful human test. Report the distinction honestly.

## 3. Development phases

### Phase 00 — Repository inspection

- Inspect the repository and existing files.
- Read `AGENTS.md`.
- Identify the current Git branch and remote.
- Inspect installed dependencies and existing scripts.
- Identify available credentials without exposing their values.
- Check whether Git commit and push access is configured.
- Produce a development plan.

**Acceptance:** Project state, Git status and implementation plan are understood. Do not make unnecessary repository changes in this phase.

### Phase 01 — Project foundation

- Set up the Next.js and TypeScript project if needed.
- Configure Tailwind CSS.
- Establish a clean folder structure.
- Configure basic development scripts.

**Acceptance:** Project starts and builds successfully.

### Phase 02 — Minimal landing page

- Create the calm, minimal landing page.
- Add a short supportive headline and description.
- Add one prominent conversation-start button.
- Avoid dashboards, unnecessary navigation and text-chat interfaces.

**Acceptance:** Landing page renders correctly on desktop and mobile.

### Phase 03 — Visual polish and accessibility

- Improve spacing, typography and responsive behaviour.
- Add keyboard accessibility.
- Ensure appropriate contrast and readable text.
- Add loading and disabled states where needed.

**Acceptance:** Landing page is usable across supported screen sizes.

### Phase 04 — Frontend voice-session state

Implement clear states:

- Idle.
- Connecting.
- Listening.
- AI speaking.
- Reconnecting.
- Error.
- Ended.

**Acceptance:** State transitions can be tested independently.

### Phase 05 — Microphone permission handling

- Request microphone permission only after the user starts a conversation.
- Handle denied permissions.
- Handle unavailable microphones.
- Handle browser compatibility errors.

**Acceptance:** Permission and error states behave correctly.

### Phase 06 — LiveKit connection foundation

- Configure LiveKit client integration.
- Establish secure server-side token generation.
- Keep credentials on the server.
- Handle connection and disconnection events.

**Acceptance:** A browser can establish and close a secure LiveKit session.

### Phase 07 — Python agent foundation

- Create the Python agent project.
- Configure the LiveKit Agents framework.
- Add environment configuration.
- Add logging that avoids sensitive conversation data.

**Acceptance:** Agent starts without configuration or runtime errors.

### Phase 08 — Browser-to-agent communication

- Connect the browser session to the agent.
- Verify microphone audio reaches the agent.
- Verify agent audio can return to the browser.

**Acceptance:** Basic bidirectional audio communication works.

### Phase 09 — Sarvam STT integration

- Integrate Sarvam streaming speech recognition.
- Verify supported model identifiers and API parameters from official documentation.
- Handle streaming partial and final transcripts.
- Evaluate Tamil, English and Tanglish recognition.

**Acceptance:** Spoken input produces usable transcripts.

### Phase 10 — Language and code-switching support

- Handle Tamil.
- Handle English.
- Handle Tanglish.
- Handle language changes within a conversation.
- Preserve the user's intended language where possible.

**Acceptance:** Test cases demonstrate reasonable recognition across the supported language combinations.

### Phase 11 — LLM provider abstraction

- Integrate OpenRouter.
- Add NVIDIA as an alternative provider.
- Use environment-based provider selection.
- Keep credentials server-side.
- Handle provider errors and timeouts.

**Acceptance:** The agent can obtain responses from the configured provider.

### Phase 12 — Conversation context

- Maintain conversation history within the active session.
- Avoid losing relevant previous statements.
- Handle short replies and incomplete sentences.
- Avoid unnecessarily repeating the same response.

**Acceptance:** Multi-turn conversation tests work correctly.

### Phase 13 — Sarvam TTS integration

- Integrate Sarvam Bulbul streaming TTS.
- Verify exact current model IDs and supported voices.
- Handle Tamil and English speech.
- Handle API errors.

**Acceptance:** Generated responses can be spoken through the browser.

### Phase 14 — Streaming voice pipeline

Connect the complete pipeline:

Browser microphone → LiveKit → STT → LLM → TTS → LiveKit → Browser speaker.

- Stream responses rather than waiting for the complete response.
- Buffer sensible text chunks.
- Preserve sentence ordering.
- Avoid overlapping audio.
- Measure actual latency.

**Acceptance:** User can speak and receive a spoken AI response.

### Phase 15 — Natural conversation behaviour

- Use short, natural conversational responses.
- Handle pauses.
- Avoid repetitive scripted responses.
- Support language switching.
- Avoid speaking over the user.

**Acceptance:** Run realistic multi-turn conversation tests.

### Phase 16 — Barge-in and interruption

- Detect when the user starts speaking during AI output.
- Stop or cancel the previous response appropriately.
- Prevent stale TTS audio from continuing.
- Process the user's new statement.
- Handle echo and false interruption cases.

**Acceptance:** User can interrupt the AI and receive a response to the new input.

### Phase 17 — Voice controls

- Implement mute and unmute.
- Implement end conversation.
- Display accurate connection and speaking states.
- Clean up microphone and session resources.

**Acceptance:** All controls work reliably.

### Phase 18 — Mental-health safety behaviour

- Clearly identify the assistant as AI.
- Never claim to be a therapist or human.
- Never diagnose users.
- Never promise recovery.
- Never encourage emotional dependency.
- Encourage appropriate trusted human support.
- Handle serious distress calmly.
- Use verified emergency-resource information rather than invented phone numbers.
- Do not generate harmful instructions.

**Acceptance:** Run a documented safety test suite and verify expected responses.

### Phase 19 — Privacy and consent

- Explain that audio and speech processing may involve third-party services.
- Do not store raw audio or transcripts by default.
- Avoid logging sensitive conversation contents.
- Provide clear session termination.
- Review credential and token security.

**Acceptance:** Privacy and security checks pass.

### Phase 20 — Error handling and recovery

Test and handle:

- Microphone permission failures.
- Internet disconnections.
- LiveKit disconnections.
- STT failures.
- LLM failures.
- TTS failures.
- API rate limits.
- Session timeouts.
- Reconnection and cleanup.

**Acceptance:** Errors are handled without silently pretending the conversation is working.

### Phase 21 — Automated testing

- Add relevant unit tests.
- Add integration tests.
- Test the complete voice pipeline.
- Test conversation interruptions.
- Test supported languages.
- Test session cleanup.
- Run all available checks.

**Acceptance:** All required automated tests pass.

### Phase 22 — Deployment preparation

- Prepare frontend deployment configuration.
- Prepare LiveKit agent deployment configuration.
- Check environment variable requirements.
- Check production security settings.
- Verify that secrets are excluded from Git.

**Acceptance:** Deployment configuration is ready and validated.

### Phase 23 — Deployment and production verification

- Deploy the frontend when credentials and access are available.
- Deploy the Python agent using the supported LiveKit deployment method.
- Connect production services.
- Verify the production conversation flow.
- Document any external blockers.

**Acceptance:** Production functionality is verified, or every remaining deployment blocker is clearly documented.

## 4. Rules for phase dependencies

- Never build on top of a failing previous phase.
- If a previous feature breaks, fix it before continuing.
- Do not introduce unnecessary dependencies.
- Follow official documentation for APIs and SDKs.
- Do not invent SDK methods, model identifiers, endpoints or parameters.
- Keep the implementation appropriate for the available development hardware.
- Avoid unnecessary local GPU requirements.
- Maintain a working application throughout development.

## 5. Final reporting format

Use this format after every phase:

```text
PHASE: [Number and name]

IMPLEMENTATION:
[What was built]

AI TEST RESULTS:
[Commands actually run and actual results]

MANUAL TEST:
[Exact PowerShell commands]

EXPECTED RESULT:
[What the human should observe]

FILES CHANGED:
[List of files]

GIT:
[Commit hash, message, branch, remote and push result]

STATUS:
WAITING FOR HUMAN TEST
```

Do not continue until the human developer confirms the result.

## 6. Start instruction

Start with Phase 00 only.

Inspect the repository, read the main `AGENTS.md` and report the current project state, including Git branch, remote and whether commit/push authentication is available.

Do not implement Phase 01 until Phase 00 has been reviewed and confirmed.

**The goal is a working, tested and verifiable product — not merely code that looks complete.**
