"""LLM provider abstraction.

OpenRouter is the primary provider. NVIDIA is the alternative. Both expose an
OpenAI-compatible chat-completions API, so we use the official LiveKit OpenAI
plugin and change only the base URL, key and model through the environment.

Only the selected provider receives the conversation. Nothing is sent to both.
"""

from __future__ import annotations

# livekit-plugins-openai 1.9.7 builds its HTTP client on httpx2, so timeouts
# must use httpx2.Timeout (the package is installed by that plugin).
import httpx2 as httpx
from livekit.agents import llm
from livekit.plugins import openai as lk_openai

from config import ConfigError, Settings

OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1"

SUPPORTED_PROVIDERS = ("openrouter", "nvidia")


def resolve_provider(settings: Settings) -> dict[str, str]:
    """Return provider connection details, or raise ConfigError if incomplete."""
    provider = settings.llm_provider.strip().lower()

    if provider == "openrouter":
        if not settings.openrouter_api_key:
            raise ConfigError("Missing required environment variables: OPENROUTER_API_KEY")
        if not settings.openrouter_model:
            raise ConfigError("Missing required environment variables: OPENROUTER_MODEL")
        return {
            "provider": "openrouter",
            "api_key": settings.openrouter_api_key,
            "model": settings.openrouter_model,
            "base_url": settings.openrouter_base_url or OPENROUTER_BASE_URL,
        }

    if provider == "nvidia":
        if not settings.nvidia_api_key:
            raise ConfigError("Missing required environment variables: NVIDIA_API_KEY")
        if not settings.nvidia_model:
            raise ConfigError("Missing required environment variables: NVIDIA_MODEL")
        return {
            "provider": "nvidia",
            "api_key": settings.nvidia_api_key,
            "model": settings.nvidia_model,
            "base_url": settings.nvidia_base_url or NVIDIA_BASE_URL,
        }

    raise ConfigError(
        f"Unsupported LLM_PROVIDER '{provider}'. Use one of: {', '.join(SUPPORTED_PROVIDERS)}"
    )


def create_llm(settings: Settings) -> llm.LLM:
    """Create the streaming chat LLM for the configured provider."""
    details = resolve_provider(settings)

    timeout = httpx.Timeout(
        settings.llm_timeout_seconds,
        connect=min(5.0, settings.llm_timeout_seconds),
    )

    extra_headers: dict[str, str] = {}
    if details["provider"] == "openrouter":
        # OpenRouter uses these headers for attribution / routing.
        extra_headers = {
            "HTTP-Referer": "https://github.com/akflamen/little-step",
            "X-Title": "Little Step",
        }

    def _build(model: str) -> lk_openai.LLM:
        return lk_openai.LLM(
            model=model,
            api_key=details["api_key"],
            base_url=details["base_url"],
            temperature=settings.llm_temperature,
            timeout=timeout,
            max_retries=1,
            extra_headers=extra_headers or None,
        )

    primary = _build(details["model"])

    # Free OpenRouter models are often rate-limited upstream (429). If fallback
    # models are configured, try the next model instead of leaving the call silent.
    fallback_models = [
        m
        for m in settings.openrouter_fallback_models
        if m and m != details["model"]
    ]
    if not fallback_models:
        return primary

    return llm.FallbackAdapter(
        [primary, *(_build(m) for m in fallback_models)],
        attempt_timeout=min(5.0, settings.llm_timeout_seconds),
        first_token_timeout=settings.llm_timeout_seconds,
        max_retry_per_llm=0,
        sticky=True,
    )
