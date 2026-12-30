from livekit.plugins import sarvam

from config import load_settings
from providers.sarvam_stt import create_stt

ENV = {
    "SARVAM_API_KEY": "test-key",
    "OPENROUTER_API_KEY": "or-key",
    "OPENROUTER_MODEL": "test/model",
}


def make_settings(**overrides):
    env = dict(ENV)
    env.update(overrides)
    return load_settings(env)


def test_stt_uses_realtime_saaras_v4_with_auto_language_and_codemix():
    stt = create_stt(make_settings())
    assert isinstance(stt, sarvam.STTRealtime)
    assert stt.model == "saaras:v4"
    opts = stt._opts
    assert opts.language == "auto"
    assert opts.mode == "codemix"
    assert opts.model == "saaras:v4"
    # Native streaming capabilities
    assert stt.capabilities.streaming is True
    assert stt.capabilities.interim_results is True


def test_stt_mode_and_language_are_configurable():
    stt = create_stt(make_settings(SARVAM_STT_MODE="transcribe", SARVAM_STT_LANGUAGE="ta-IN"))
    assert stt._opts.mode == "transcribe"
    assert stt._opts.language == "ta-IN"
