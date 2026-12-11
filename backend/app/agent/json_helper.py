"""Shared helper: ask the LLM for a JSON object, validate its shape, re-ask on failure.

Used by flashcards and quiz generation (sprint S1). If every attempt fails, it returns None
so the caller can use its existing deterministic fallback.
"""
from __future__ import annotations

import json
import logging
import re
from typing import Any, Optional

logger = logging.getLogger(__name__)


def parse_json_object(text: str) -> Optional[dict[str, Any]]:
    """Strip code fences and parse the first {...} block. Returns None if it is not a JSON object."""
    cleaned = (text or "").strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if not match:
        return None
    try:
        parsed = json.loads(match.group(0))
    except ValueError:
        return None
    return parsed if isinstance(parsed, dict) else None


def shape_error(parsed: Optional[dict[str, Any]], list_key: str) -> Optional[str]:
    """Return a short problem description, or None when parsed[list_key] is a non-empty list of objects."""
    if parsed is None:
        return "The reply was not a valid JSON object."
    items = parsed.get(list_key)
    if not isinstance(items, list) or not items:
        return f'The JSON must contain a non-empty list under the key "{list_key}".'
    if not all(isinstance(i, dict) for i in items):
        return f'Every entry in "{list_key}" must be a JSON object.'
    return None


async def complete_json(
    llm_router: Any,
    messages: list[dict[str, str]],
    list_key: str,
    max_reasks: int = 2,
    **kwargs: Any,
) -> Optional[dict[str, Any]]:
    """Call llm_router.acomplete, validate, and re-ask (with the error) up to max_reasks times."""
    convo = list(messages)
    for attempt in range(max_reasks + 1):
        res = await llm_router.acomplete(messages=convo, **kwargs)
        parsed = parse_json_object(res.content)
        problem = shape_error(parsed, list_key)
        if problem is None:
            return parsed
        logger.warning("LLM JSON invalid (attempt %d/%d): %s", attempt + 1, max_reasks + 1, problem)
        convo = convo + [
            {"role": "assistant", "content": (res.content or "")[:2000]},
            {
                "role": "user",
                "content": f"{problem} Reply again with ONLY the corrected JSON object, no code fences, no commentary.",
            },
        ]
    return None
