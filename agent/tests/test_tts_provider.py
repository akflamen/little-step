from livekit.plugins import sarvam

from config import load_settings
from providers.sarvam_tts import create_tts

ENV = {
    "SARVAM_API_KEY": "test-key",
    "OPENROUTER_API_KEY": "or-key",
    "OPENROUTER_MODEL": "test/model",
}


def make_settings(**overrides):
    env = dict(ENV)
    env.update(overrides)
    return load_settings(env)


def test_tts_uses_bulbul_v4_flash_streaming_websocket_provider():
    tts = create_tts(make_settings())
    assert isinstance(tts, sarvam.TTS)
    assert tts.model == "bulbul:v4-flash"
    assert tts.capabilities.streaming is True
    assert tts.sample_rate == 22050
    assert tts._opts.speaker == "gokul_ta_narration"
    assert str(tts._opts.target_language_code) == "ta-IN"


def test_default_tts_speaker_is_in_official_v4_flash_catalogue():
    assert sarvam.tts.validate_model_speaker_compatibility(
        "bulbul:v4-flash", "gokul_ta_narration"
    )


def test_incompatible_v3_speaker_with_v4_flash_is_rejected():
    # The plugin itself refuses a speaker that is not valid for the model.
    try:
        sarvam.TTS(
            model="bulbul:v4-flash",
            speaker="shubh",
            api_key="test-key",
        )
    except ValueError as error:
        assert "not compatible" in str(error)
    else:
        raise AssertionError("expected ValueError for incompatible speaker")


def test_tts_voice_is_consistent_for_the_session():
    settings = make_settings()
    first = create_tts(settings)
    second = create_tts(settings)
    assert first._opts.speaker == second._opts.speaker
    assert first._opts.model == second._opts.model
    assert first._opts.target_language_code == second._opts.target_language_code
