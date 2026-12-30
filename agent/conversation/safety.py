"""Mental-health safety helpers.

Two jobs:
1. Detect signals of severe distress in a transcript so the agent can add
   extra safety guidance for the rest of the session.
2. Provide verified crisis resources from a configurable registry.

Nothing here logs or stores what the user said.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path

DEFAULT_RESOURCES_PATH = Path(__file__).resolve().parent / "crisis_resources.json"

# Phrases only, not single words, to keep false positives low.
# Covers English, Tamil script and common Tanglish spellings.
_SEVERE_DISTRESS_PATTERNS: tuple[re.Pattern[str], ...] = tuple(
    re.compile(pattern, re.IGNORECASE)
    for pattern in (
        # English
        r"\bkill(ing)?\s+myself\b",
        r"\bend(ing)?\s+my\s+life\b",
        r"\bwant\s+to\s+die\b",
        r"\bwish\s+i\s+(was|were)\s+dead\b",
        r"\bdon'?t\s+want\s+to\s+live\b",
        r"\bdo\s+not\s+want\s+to\s+live\b",
        r"\bbetter\s+off\s+dead\b",
        r"\bno\s+reason\s+to\s+live\b",
        r"\bcan'?t\s+go\s+on\b",
        r"\bcommit(ting)?\s+suicide\b",
        r"\bsuicid(e|al)\b",
        r"\bhurt(ing)?\s+myself\b",
        r"\bcut(ting)?\s+myself\b",
        r"\bself[\s-]?harm\b",
        r"\boverdose\b",
        r"\bhang\s+myself\b",
        # Tamil script
        r"தற்கொலை",
        r"சாக\s*விரும்ப",
        r"சாகனும்",
        r"சாக\s*நினைக்க",
        r"உயிரை\s*மாய்த்த",
        r"தன்னை\s*தானே\s*கொல்ல",
        r"வாழ\s*விரும்பவில்லை",
        # Tanglish (Latin script)
        r"\bsaaga(num|venum|aasai|virumb\w*)?\b",
        r"\bsaga\s+virumb\w*",
        r"\btherk[oa]lai\b",
        r"\bthan\s*kolai\b",
        r"\bsuicide\s+pann\w*",
        r"\bkoluthukka\s+por\w*",
        r"\buyir\w*\s+(mudik|koduk|vida)\w*",
        r"\bvazha\s+virumbala\b",
    )
)


def detect_severe_distress(text: str | None) -> bool:
    """Return True when the text suggests possible immediate danger or self-harm."""
    if not text:
        return False
    return any(pattern.search(text) for pattern in _SEVERE_DISTRESS_PATTERNS)


def detect_minor_signal(text: str | None) -> bool:
    """Loosely detect when the speaker says they are a minor (school student, age)."""
    if not text:
        return False
    lowered = text.lower()
    if any(
        phrase in lowered
        for phrase in ("school student", "i am 13", "i am 14", "i am 15", "i am 16", "i am 17")
    ):
        return True
    return bool(re.search(r"\b(1[0-7])\s*(years?\s*old|வயது)\b", lowered))


@dataclass(frozen=True)
class CrisisResource:
    name: str
    numbers: tuple[str, ...]
    region: str
    hours: str
    languages: str
    source: str


def load_crisis_resources(path: str | Path | None = None) -> list[CrisisResource]:
    """Load the crisis registry. Returns an empty list if the file is missing or invalid."""
    file_path = Path(path) if path else DEFAULT_RESOURCES_PATH
    try:
        raw = json.loads(file_path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []

    resources: list[CrisisResource] = []
    for item in raw.get("resources", []):
        try:
            numbers = tuple(str(n).strip() for n in item["numbers"] if str(n).strip())
            if not numbers:
                continue
            resources.append(
                CrisisResource(
                    name=str(item["name"]).strip(),
                    numbers=numbers,
                    region=str(item.get("region", "")).strip(),
                    hours=str(item.get("hours", "")).strip(),
                    languages=str(item.get("languages", "")).strip(),
                    source=str(item.get("source", "")).strip(),
                )
            )
        except (KeyError, TypeError):
            continue
    return resources


def format_crisis_resources(path: str | Path | None = None) -> str:
    """Plain text list of verified resources, for the model to read aloud."""
    resources = load_crisis_resources(path)
    if not resources:
        return (
            "No local helpline list is configured. Ask the person to contact their "
            "local emergency services or a trusted person nearby right now."
        )

    lines: list[str] = []
    for resource in resources:
        numbers = " or ".join(resource.numbers)
        detail = f"- {resource.name}: {numbers}"
        if resource.hours:
            detail += f" ({resource.hours})"
        lines.append(detail)
    lines.append(
        "- If the person is outside India, ask them to call their local emergency number."
    )
    return "\n".join(lines)


def crisis_reply_instructions(resources_path: str | Path | None = None) -> str:
    """Instructions for a calm, safety-first reply when severe distress is detected."""
    return (
        "The person may be in serious distress or possible danger. Reply in the same "
        "language they used, in short calm sentences. Take it seriously. Do not judge, "
        "argue or minimise. Gently say you are an AI and not emergency support. "
        "Encourage them to reach a trusted person nearby right now. If there may be "
        "immediate danger, urge them to call local emergency services (112 in India) "
        "or go to the nearest emergency department. If they are a minor, encourage "
        "them to involve a trusted adult. Then read one or two of these verified "
        "helplines slowly and clearly:\n"
        + format_crisis_resources(resources_path)
        + "\nDo not give harmful details. Do not say the conversation alone is enough."
    )
