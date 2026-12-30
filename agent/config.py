"""Environment configuration for the Little Step voice agent.

All secrets come from the environment. Nothing here is logged.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path
from typing import Mapping

BASE_DIR = Path(__file__).resolve().parent


class ConfigError(RuntimeError):
    """Raised when required configuration is missing or invalid."""


def load_env_files() -> None:
    """Load agent/.env or the repo-root .env if present. Never overrides real env vars."""
    try:
        from dotenv import load_dotenv
    except ImportError:  # pragma: no cover - dotenv is in requirements.txt
        return

    for candidate in (BASE_DIR / ".env", BASE_DIR.parent / ".env"):
        if candidate.is_file():
            load_dotenv(candidate, override=False)


def _env(env: Mapping[str, str], name: str, default: str | None = None) -> str:
    value = env.get(name)
    if value is None or value.strip() == "":
        return default or ""
    return value.strip()


def _env_float(env: Mapping[str, str], name: str, default: float) -> float:
    raw = _env(env, name)
    if not raw:
        return default
    try:
        return float(raw)
    except ValueError as exc:
        raise ConfigError(f"{name} must be a number") from exc


def _env_bool(env: Mapping[str, str], name: str, default: bool) -> bool:
    raw = _env(env, name).lower()
    if not raw:
        return default
    return raw in {"1", "true", "yes", "on"}


def _env_list(env: Mapping[str, str], name: str) -> tuple[str, ...]:
    """Parse a comma-separated list; trims items and drops empties/duplicates."""
    raw = _env(env, name)
    if not raw:
        return ()
    items: list[str] = []
    for part in raw.split(","):
        item = part.strip()
        if item and item not in items:
            items.append(item)
    return tuple(items)


def _env_int(env: Mapping[str, str], name: str, default: int) -> int:
    raw = _env(env, name)
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError as exc:
        raise ConfigError(f"{name} must be an integer") from exc


@dataclass(frozen=True)
class Settings:
    # Speech recognition (Sarvam saaras:v4, realtime WebSocket)
    sarvam_api_key: str
    stt_model: str
    stt_language: str
    stt_mode: str
    stt_stream_type: str
    stt_prompt: str

    # Speech generation (Sarvam bulbul:v4-flash, streaming WebSocket)
    tts_model: str
    tts_language: str
    tts_speaker: str
    tts_sample_rate: int
    tts_pace: float
    tts_codec: str

    # LLM (provider abstraction: openrouter | nvidia)
    llm_provider: str
    llm_temperature: float
    llm_timeout_seconds: float
    openrouter_api_key: str
    openrouter_model: str
    openrouter_base_url: str
    openrouter_fallback_models: tuple[str, ...]
    nvidia_api_key: str
    nvidia_model: str
    nvidia_base_url: str

    # Conversation behaviour
    allow_interruptions: bool
    min_interruption_duration: float
    false_interruption_timeout: float
    user_away_timeout: float

    # Privacy / logging
    log_transcripts: bool
    latency_logging: bool
    crisis_resources_path: str


def load_settings(
    env: Mapping[str, str] | None = None, *, require_credentials: bool = True
) -> Settings:
    """Build Settings from the environment.

    Raises ConfigError with the *names* of missing variables only.
    """
    source: Mapping[str, str] = os.environ if env is None else env

    provider = _env(source, "LLM_PROVIDER", "openrouter").lower()
    if provider not in {"openrouter", "nvidia"}:
        raise ConfigError("LLM_PROVIDER must be 'openrouter' or 'nvidia'")

    sarvam_key = _env(source, "SARVAM_API_KEY")
    openrouter_key = _env(source, "OPENROUTER_API_KEY")
    openrouter_model = _env(source, "OPENROUTER_MODEL")
    nvidia_key = _env(source, "NVIDIA_API_KEY")
    nvidia_model = _env(source, "NVIDIA_MODEL")

    if require_credentials:
        missing: list[str] = []
        if not sarvam_key:
            missing.append("SARVAM_API_KEY")
        if provider == "openrouter":
            if not openrouter_key:
                missing.append("OPENROUTER_API_KEY")
            if not openrouter_model:
                missing.append("OPENROUTER_MODEL")
        else:
            if not nvidia_key:
                missing.append("NVIDIA_API_KEY")
            if not nvidia_model:
                missing.append("NVIDIA_MODEL")
        if missing:
            raise ConfigError(
                "Missing required environment variables: " + ", ".join(missing)
            )

    settings = Settings(
        sarvam_api_key=sarvam_key,
        stt_model=_env(source, "SARVAM_STT_MODEL", "saaras:v4"),
        stt_language=_env(source, "SARVAM_STT_LANGUAGE", "auto"),
        stt_mode=_env(source, "SARVAM_STT_MODE", "codemix"),
        stt_stream_type=_env(source, "SARVAM_STT_STREAM_TYPE", "balanced"),
        stt_prompt=_env(source, "SARVAM_STT_PROMPT"),
        tts_model=_env(source, "SARVAM_TTS_MODEL", "bulbul:v4-flash"),
        tts_language=_env(source, "SARVAM_TTS_LANGUAGE", "ta-IN"),
        tts_speaker=_env(source, "SARVAM_TTS_SPEAKER", "gokul_ta_narration"),
        tts_sample_rate=_env_int(source, "SARVAM_TTS_SAMPLE_RATE", 22050),
        tts_pace=_env_float(source, "SARVAM_TTS_PACE", 1.0),
        tts_codec=_env(source, "SARVAM_TTS_CODEC", "mp3"),
        llm_provider=provider,
        llm_temperature=_env_float(source, "LLM_TEMPERATURE", 0.6),
        llm_timeout_seconds=_env_float(source, "LLM_TIMEOUT_SECONDS", 15.0),
        openrouter_api_key=openrouter_key,
        openrouter_model=openrouter_model,
        openrouter_base_url=_env(
            source, "OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1"
        ),
        openrouter_fallback_models=_env_list(
            source, "OPENROUTER_FALLBACK_MODELS"
        ),
        nvidia_api_key=nvidia_key,
        nvidia_model=nvidia_model,
        nvidia_base_url=_env(
            source, "NVIDIA_BASE_URL", "https://integrate.api.nvidia.com/v1"
        ),
        allow_interruptions=_env_bool(source, "ALLOW_INTERRUPTIONS", True),
        min_interruption_duration=_env_float(source, "MIN_INTERRUPTION_DURATION", 0.4),
        false_interruption_timeout=_env_float(
            source, "FALSE_INTERRUPTION_TIMEOUT", 1.2
        ),
        user_away_timeout=_env_float(source, "USER_AWAY_TIMEOUT", 20.0),
        log_transcripts=_env_bool(source, "LOG_TRANSCRIPTS", False),
        latency_logging=_env_bool(source, "LATENCY_LOGGING", True),
        crisis_resources_path=_env(
            source,
            "CRISIS_RESOURCES_PATH",
            str(BASE_DIR / "conversation" / "crisis_resources.json"),
        ),
    )

    if settings.llm_timeout_seconds <= 0:
        raise ConfigError("LLM_TIMEOUT_SECONDS must be greater than 0")
    if settings.tts_sample_rate not in {8000, 16000, 22050, 24000, 32000, 44100, 48000}:
        raise ConfigError("SARVAM_TTS_SAMPLE_RATE is not supported")
    if settings.stt_mode not in {"transcribe", "translate", "verbatim", "translit", "codemix"}:
        raise ConfigError(
            "SARVAM_STT_MODE must be one of transcribe, translate, verbatim, translit, codemix"
        )
    if settings.stt_stream_type not in {"fast", "balanced", "simulated"}:
        raise ConfigError("SARVAM_STT_STREAM_TYPE must be fast, balanced or simulated")

    return settings
