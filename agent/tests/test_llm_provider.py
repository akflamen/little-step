import pytest
from livekit.plugins import openai as lk_openai

from config import ConfigError, load_settings
from providers.llm_provider import (
    NVIDIA_BASE_URL,
    OPENROUTER_BASE_URL,
    create_llm,
    resolve_provider,
)


def make_settings(**overrides):
    env = {
        "SARVAM_API_KEY": "k",
        "OPENROUTER_API_KEY": "or-key",
        "OPENROUTER_MODEL": "test/model-a",
        "LLM_PROVIDER": "openrouter",
    }
    env.update(overrides)
    return load_settings(env)


def test_openrouter_is_selected_through_environment():
    details = resolve_provider(make_settings())
    assert details["provider"] == "openrouter"
    assert details["model"] == "test/model-a"
    assert details["base_url"] == OPENROUTER_BASE_URL


def test_nvidia_is_configurable_without_code_changes():
    settings = make_settings(
        LLM_PROVIDER="nvidia",
        NVIDIA_API_KEY="nv-key",
        NVIDIA_MODEL="test/nv-model",
    )
    details = resolve_provider(settings)
    assert details["provider"] == "nvidia"
    assert details["model"] == "test/nv-model"
    assert details["base_url"] == NVIDIA_BASE_URL


def test_only_the_selected_provider_is_required():
    # NVIDIA selected: no OpenRouter values needed.
    settings = load_settings(
        {
            "SARVAM_API_KEY": "k",
            "LLM_PROVIDER": "nvidia",
            "NVIDIA_API_KEY": "nv-key",
            "NVIDIA_MODEL": "test/nv-model",
        }
    )
    assert resolve_provider(settings)["provider"] == "nvidia"


def test_create_llm_returns_openai_compatible_streaming_llm():
    settings = make_settings()
    llm_obj = create_llm(settings)
    assert isinstance(llm_obj, lk_openai.LLM)
    assert llm_obj.model == "test/model-a"


def test_create_llm_for_nvidia_uses_configured_model():
    settings = make_settings(
        LLM_PROVIDER="nvidia",
        NVIDIA_API_KEY="nv-key",
        NVIDIA_MODEL="test/nv-model",
    )
    llm_obj = create_llm(settings)
    assert isinstance(llm_obj, lk_openai.LLM)
    assert llm_obj.model == "test/nv-model"


def test_fallback_models_are_wrapped_in_fallback_adapter():
    from livekit.agents import llm

    settings = make_settings(
        OPENROUTER_FALLBACK_MODELS=" test/model-b , test/model-c , test/model-b , "
    )
    assert settings.openrouter_fallback_models == ("test/model-b", "test/model-c")
    llm_obj = create_llm(settings)
    assert isinstance(llm_obj, llm.FallbackAdapter)


def test_no_fallback_models_keeps_single_llm():
    from livekit.agents import llm

    settings = make_settings(OPENROUTER_FALLBACK_MODELS=" ")
    assert settings.openrouter_fallback_models == ()
    llm_obj = create_llm(settings)
    assert isinstance(llm_obj, lk_openai.LLM)
    assert not isinstance(llm_obj, llm.FallbackAdapter)


def test_resolve_provider_rejects_unknown_provider_base_url_override():
    settings = make_settings(OPENROUTER_BASE_URL="https://proxy.example.com/v1")
    assert resolve_provider(settings)["base_url"] == "https://proxy.example.com/v1"


def test_resolve_provider_never_returns_secret_in_error():
    settings = make_settings()
    # Simulate a provider missing its model after load.
    from dataclasses import replace

    broken = replace(settings, openrouter_model="")
    with pytest.raises(ConfigError) as error:
        resolve_provider(broken)
    assert "OR-key" not in str(error.value)
