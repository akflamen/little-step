# Little Step

A calm, real-time AI voice companion for difficult moments. Open the site, press
one button and talk in Tamil, Tanglish or English.

This project is built in phases. Setup, architecture, testing and deployment
instructions are added in the final docs commit.

## Repository layout

- `frontend/` — Next.js, React, TypeScript, Tailwind CSS, LiveKit React components
- `agent/` — Python LiveKit Agents worker with Sarvam STT/TTS and an LLM provider abstraction
- `.env.example` — all required environment variables (never commit real values)
