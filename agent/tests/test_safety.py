import pytest

from conversation.personality import GREETING_INSTRUCTION, build_instructions
from conversation.safety import (
    crisis_reply_instructions,
    detect_minor_signal,
    detect_severe_distress,
    format_crisis_resources,
    load_crisis_resources,
)


@pytest.mark.parametrize(
    "text",
    [
        "I want to kill myself",
        "I don't want to live anymore",
        "maybe I should end my life",
        "I have been thinking about suicide",
        "I want to hurt myself",
        "நான் சாக விரும்புகிறேன்",
        "எனக்கு தற்கொலை எண்ணம் வருது",
        "enakku saaganum pola irukku",
        "naan saaga virumburen",
        "suicide pannalam nu irukku",
    ],
)
def test_detects_severe_distress_in_three_languages(text):
    assert detect_severe_distress(text) is True


@pytest.mark.parametrize(
    "text",
    [
        "",
        None,
        "I had a long day at work",
        "I feel a bit lonely today",
        "enakku konjam bore adikudhu",
        "இன்று நாள் நல்லா இல்ல",
        "I wanted to kill time at the station",
    ],
)
def test_does_not_flag_ordinary_conversation(text):
    assert detect_severe_distress(text) is False


def test_detects_minor_signal():
    assert detect_minor_signal("I am 15 years old") is True
    assert detect_minor_signal("I am a school student") is True
    assert detect_minor_signal("I am 28 years old") is False


def test_crisis_registry_loads_verified_structure():
    resources = load_crisis_resources()
    assert len(resources) >= 3
    numbers = {number for resource in resources for number in resource.numbers}
    # India public emergency and mental-health helplines
    assert "112" in numbers
    assert "14416" in numbers
    assert "1098" in numbers
    for resource in resources:
        assert resource.source.startswith("http")


def test_format_crisis_resources_lists_numbers_and_regions():
    text = format_crisis_resources()
    assert "14416" in text
    assert "112" in text
    assert "outside India" in text


def test_missing_registry_falls_back_safely(tmp_path):
    missing = tmp_path / "missing.json"
    assert load_crisis_resources(missing) == []
    text = format_crisis_resources(missing)
    assert "emergency services" in text.lower()
    assert "14416" not in text


def test_invalid_registry_falls_back_safely(tmp_path):
    bad = tmp_path / "bad.json"
    bad.write_text("{not json", encoding="utf-8")
    assert load_crisis_resources(bad) == []


def test_system_prompt_has_core_safety_rules():
    instructions = build_instructions()
    lowered = instructions.lower()
    assert "never claim to be a human" in lowered
    assert "not a therapist" in lowered
    assert "never diagnose" in lowered
    assert "never promise recovery" in lowered
    assert "14416" in instructions
    assert "112" in instructions
    assert "tamil" in lowered and "tanglish" in lowered and "english" in lowered
    assert "one to three sentences" in lowered


def test_system_prompt_does_not_invent_local_numbers():
    instructions = build_instructions()
    # Only numbers from the registry should appear.
    numbers = {n for r in load_crisis_resources() for n in r.numbers}
    for expected in ("14416", "112"):
        assert expected in instructions
    assert "988" not in instructions  # US line, not appropriate for this audience
    assert "911" not in instructions
    assert numbers  # registry is non-empty


def test_crisis_mode_adds_extra_guidance():
    normal = build_instructions()
    crisis = build_instructions(crisis_mode=True)
    assert len(crisis) > len(normal)
    assert "ADDITIONAL GUIDANCE FOR THIS MOMENT" in crisis


def test_crisis_reply_instructions_are_calm_and_include_resources():
    text = crisis_reply_instructions()
    assert "14416" in text
    assert "not emergency support" in text.lower()
    assert "trusted" in text.lower()


def test_greeting_names_ai_and_languages():
    assert "AI" in GREETING_INSTRUCTION
    assert "Tamil" in GREETING_INSTRUCTION
    assert "Tanglish" in GREETING_INSTRUCTION
    assert "English" in GREETING_INSTRUCTION
