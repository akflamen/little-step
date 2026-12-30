"""Sarvam bulbul:v4-flash streaming text to speech.

Uses the official LiveKit Sarvam plugin. The plugin tokenizes streamed LLM
text into sentences and sends them over Sarvam's TTS WebSocket, so audio
starts before the full reply is generated.
"""

from __future__ import annotations

from livekit.plugins import sarvam

from config import Settings


def create_tts(settings: Settings) -> sarvam.TTS:
    """Create the streaming TTS provider from settings.

    The language and speaker are kept constant for the whole call so the
    companion's voice does not change mid-conversation.
    """
    return sarvam.TTS(
        target_language_code=settings.tts_language,
        model=settings.tts_model,
        speaker=settings.tts_speaker,
        speech_sample_rate=settings.tts_sample_rate,
        pace=settings.tts_pace,
        output_audio_codec=settings.tts_codec,
        api_key=settings.sarvam_api_key,
    )
