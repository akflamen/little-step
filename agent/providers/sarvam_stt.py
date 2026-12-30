"""Sarvam saaras:v4 realtime speech recognition.

Uses the official LiveKit Sarvam plugin, which speaks to Sarvam's realtime
WebSocket endpoint and streams interim + final transcripts.
"""

from __future__ import annotations

from livekit.plugins import sarvam

from config import Settings


def create_stt(settings: Settings) -> sarvam.STTRealtime:
    """Create the streaming STT provider from settings.

    - language "auto" lets Sarvam detect Tamil / English / mixed speech.
    - mode "codemix" keeps code-mixed Tamil-English as spoken.
    - endpointing "vad" lets Sarvam decide turn boundaries; the AgentSession
      still uses Silero VAD locally for barge-in.
    """
    kwargs: dict[str, object] = {
        "language": settings.stt_language,
        "model": settings.stt_model,
        "mode": settings.stt_mode,
        "stream_type": settings.stt_stream_type,
        "endpointing": "vad",
        "encoding": "linear16",
        "sample_rate": 16000,
        "api_key": settings.sarvam_api_key,
    }
    if settings.stt_prompt:
        kwargs["prompt"] = settings.stt_prompt

    return sarvam.STTRealtime(**kwargs)  # type: ignore[arg-type]
