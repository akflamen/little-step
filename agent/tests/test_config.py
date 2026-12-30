import pytest

from config import ConfigError, load_settings


def base_env(**overrides):
    env = {
        "SARVAM_API_KEY": "sarvam-test-key",
        "OPENROUTER_API_KEY": "openrouter-test-key",
        "OPENROUTER_MODEL": "test/model",
        "LLM_PROVIDER": "openrouter",
    }
    env.update(overrides)
    return env


def test_loads_defaults_for_verified_models():
    settings = load_settings(base_env())

    # Verified against livekit-plugins-sarvam 1.9.7:
    # STTRealtime supports saaras:v4 with language="auto" and mode="codemix".
    # TTS supports bulbul:v4-flash with Tamil speaker ids from the catalogue.
    assert settings.stt_model == "saaras:v4"
    assert settings.stt_language == "auto"
    assert settings.stt_mode == "codemix"
    assert settings.tts_model == "bulbul:v4-flash"
    assert settings.tts_language == "ta-IN"
    assert settings.tts_speaker == "gokul_ta_narration"
    assert settings.allow_interruptions is True
    assert settings.log_transcripts is False


def test_missing_credentials_raise_without_leaking_values():
    with pytest.raises(ConfigError) as error:
        load_settings({"LLM_PROVIDER": "openrouter"})

    message = str(error.value)
    assert "SARVAM_API_KEY" in message
    assert "OPENROUTER_API_KEY" in message
    assert "OPENROUTER_MODEL" in message
    assert "sarvam-test-key" not in message


def test_nvidia_provider_needs_nvidia_values():
    with pytest.raises(ConfigError) as error:
        load_settings(base_env(LLM_PROVIDER="nvidia"))

    message = str(error.value)
    assert "NVIDIA_API_KEY" in message
    assert "NVIDIA_MODEL" in message


def test_unknown_provider_is_rejected():
    with pytest.raises(ConfigError):
        load_settings(base_env(LLM_PROVIDER="something-else"))


def test_invalid_stt_mode_is_rejected():
    with pytest.raises(ConfigError):
        load_settings(base_env(SARVAM_STT_MODE="invented-mode"))


def test_invalid_number_and_sample_rate_are_rejected():
    with pytest.raises(ConfigError):
        load_settings(base_env(LLM_TIMEOUT_SECONDS="fast"))
    with pytest.raises(ConfigError):
        load_settings(base_env(SARVAM_TTS_SAMPLE_RATE="99999"))


def test_numeric_overrides_are_parsed():
    settings = load_settings(
        base_env(
            LLM_TIMEOUT_SECONDS="9.5",
            SARVAM_TTS_SAMPLE_RATE="16000",
            ALLOW_INTERRUPTIONS="false",
            MIN_INTERRUPTION_DURATION="0.5",
        )
    )
    assert settings.llm_timeout_seconds == 9.5
    assert settings.tts_sample_rate == 16000
    assert settings.allow_interruptions is False
    assert settings.min_interruption_duration == 0.5


def test_credentials_are_optional_when_not_required():
    settings = load_settings({}, require_credentials=False)
    assert settings.sarvam_api_key == ""
    assert settings.llm_provider == "openrouter"
