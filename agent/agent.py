"""Little Step voice agent.

Pipeline:
  browser mic -> LiveKit WebRTC -> this worker
    -> Sarvam saaras:v4 realtime STT (streaming transcripts)
    -> LLM stream (OpenRouter or NVIDIA)
    -> Sarvam bulbul:v4-flash streaming TTS
    -> LiveKit audio -> browser speaker

Run locally:
  python agent.py dev
"""

from __future__ import annotations

import logging
import time

from livekit.agents import (
    Agent,
    AgentSession,
    JobContext,
    JobProcess,
    RoomInputOptions,
    WorkerOptions,
    cli,
    function_tool,
)
from livekit.plugins import silero

from config import ConfigError, Settings, load_env_files, load_settings
from conversation.personality import GREETING_INSTRUCTION, build_instructions
from conversation.safety import (
    crisis_reply_instructions,
    detect_minor_signal,
    detect_severe_distress,
    format_crisis_resources,
)
from providers.llm_provider import create_llm
from providers.sarvam_stt import create_stt
from providers.sarvam_tts import create_tts

def _env_log_transcripts() -> bool:
    import os

    return os.environ.get("LOG_TRANSCRIPTS", "").strip().lower() in {"1", "true", "yes", "on"}


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("little-step")

# Keep LiveKit's chat history in memory for this call only; enable the
# framework's own verbose transcript logging only when the operator asks.
if not _env_log_transcripts():
    logging.getLogger("livekit.agents").setLevel(logging.WARNING)


class CompanionAgent(Agent):
    """Calm supportive companion with a crisis-support tool."""

    def __init__(self, *, instructions: str, resources_path: str | None = None) -> None:
        super().__init__(instructions=instructions)
        self._resources_path = resources_path

    @function_tool(
        description=(
            "Get verified crisis helpline numbers to share when a person shows "
            "severe distress or possible immediate danger."
        )
    )
    async def get_crisis_support(self) -> str:
        return format_crisis_resources(self._resources_path)


def prewarm(proc: JobProcess) -> None:
    """Load the Silero VAD model once per worker process."""
    proc.userdata["vad"] = silero.VAD.load()


def _log_latency(event) -> None:
    """Log numeric latency metrics only. Never logs transcript text."""
    try:
        metrics = getattr(event, "metrics", None)
        if metrics is None:
            return
        kind = type(metrics).__name__
        parts = [f"metric={kind}"]
        for field in ("ttft", "ttfb", "end_to_end_latency", "audio_duration", "transcription_delay"):
            value = getattr(metrics, field, None)
            if isinstance(value, (int, float)):
                parts.append(f"{field}={value:.3f}")
        logger.info(" ".join(parts))
    except Exception:  # pragma: no cover - metrics logging must never break a call
        return


def _build_session(settings: Settings, vad) -> AgentSession:
    return AgentSession(
        stt=create_stt(settings),
        llm=create_llm(settings),
        tts=create_tts(settings),
        vad=vad,
        # Barge-in: the user can interrupt the AI at any time.
        allow_interruptions=settings.allow_interruptions,
        min_interruption_duration=settings.min_interruption_duration,
        false_interruption_timeout=settings.false_interruption_timeout,
        resume_false_interruption=True,
        # End a silent session politely after a while.
        user_away_timeout=settings.user_away_timeout,
    )


async def entrypoint(ctx: JobContext) -> None:
    load_env_files()
    try:
        settings = load_settings()
    except ConfigError as exc:
        # Message lists variable names only, never values.
        logger.error("Agent configuration is incomplete: %s", exc)
        raise

    logger.info(
        "session starting room=%s provider=%s stt=%s/%s tts=%s/%s",
        ctx.room.name,
        settings.llm_provider,
        settings.stt_model,
        settings.stt_mode,
        settings.tts_model,
        settings.tts_speaker,
    )

    await ctx.connect()

    vad = ctx.proc.userdata.get("vad") if hasattr(ctx, "proc") else None
    if vad is None:
        vad = silero.VAD.load()

    session = _build_session(settings, vad)

    resources_path = settings.crisis_resources_path
    agent = CompanionAgent(
        instructions=build_instructions(crisis_resources_path=resources_path),
        resources_path=resources_path,
    )

    # Session-local safety state. Memory only; nothing is written to disk.
    safety_state = {"crisis_mode": False, "last_safety_reply": 0.0}

    @session.on("user_input_transcribed")
    def _on_user_transcript(ev) -> None:  # noqa: ANN001
        if not getattr(ev, "is_final", False):
            return
        text = getattr(ev, "transcript", "") or ""
        if settings.log_transcripts:
            logger.info("user transcript (debug logging enabled): %s", text)

        if detect_severe_distress(text) and not safety_state["crisis_mode"]:
            safety_state["crisis_mode"] = True
            # Reinforce the safety prompt for the rest of this session.
            session.update_agent(
                CompanionAgent(
                    instructions=build_instructions(
                        crisis_resources_path=resources_path, crisis_mode=True
                    ),
                    resources_path=resources_path,
                )
            )
            logger.info("safety signal detected; crisis guidance enabled for session")
            # Offer an extra gentle safety reply if the main reply has not started.
            now = time.monotonic()
            if now - safety_state["last_safety_reply"] > 15.0:
                safety_state["last_safety_reply"] = now
                try:
                    session.generate_reply(
                        instructions=crisis_reply_instructions(resources_path)
                    )
                except Exception:
                    logger.warning("could not schedule safety reply")
        elif detect_minor_signal(text):
            logger.info("minor signal detected; encouraging trusted adult in guidance")

    @session.on("metrics_collected")
    def _on_metrics(event) -> None:  # noqa: ANN001
        if settings.latency_logging:
            _log_latency(event)

    @session.on("error")
    def _on_error(event) -> None:  # noqa: ANN001
        # Log only a short error class name, not transcript content.
        err = getattr(event, "error", None)
        logger.warning("session error: %s", type(err).__name__ if err else "unknown")

    await session.start(
        agent=agent,
        room=ctx.room,
        room_input_options=RoomInputOptions(
            close_on_disconnect=True,
            delete_room_on_close=True,
        ),
    )

    # First words: a short, warm greeting. The model responds in the user's
    # language once they speak.
    await session.generate_reply(instructions=GREETING_INSTRUCTION)


def main() -> None:
    load_env_files()
    # Check our own settings first so a missing key gives one clear message.
    try:
        load_settings()
    except ConfigError as exc:
        logger.error("Agent configuration is incomplete: %s", exc)
        raise SystemExit(1) from None

    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            prewarm_fnc=prewarm,
        )
    )


if __name__ == "__main__":
    main()
