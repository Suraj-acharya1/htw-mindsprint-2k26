"""Sprint S1: shared LLM JSON helper (code fences, shape validation, re-ask, fallback)."""
import asyncio
from types import SimpleNamespace

from app.agent.json_helper import complete_json, parse_json_object, shape_error


class FakeRouter:
    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []

    async def acomplete(self, messages, **kwargs):
        self.calls.append(messages)
        return SimpleNamespace(content=self.replies.pop(0))


def run(coro):
    return asyncio.run(coro)


def test_parse_strips_code_fences_and_rejects_non_objects() -> None:
    assert parse_json_object('```json\n{"cards": [{"a": 1}]}\n```') == {"cards": [{"a": 1}]}
    assert parse_json_object("no json here") is None
    assert parse_json_object("{broken") is None
    assert parse_json_object("[1, 2]") is None


def test_shape_error_checks_key_and_entries() -> None:
    assert shape_error({"cards": [{"f": 1}]}, "cards") is None
    assert "cards" in shape_error({"cards": []}, "cards")
    assert "cards" in shape_error({"other": 1}, "cards")
    assert "object" in shape_error({"cards": ["x"]}, "cards")
    assert shape_error(None, "cards")


def test_valid_first_reply_makes_one_call() -> None:
    r = FakeRouter(['{"cards": [{"front": "a", "back": "b"}]}'])
    out = run(complete_json(r, [{"role": "user", "content": "go"}], "cards"))
    assert out["cards"][0]["front"] == "a" and len(r.calls) == 1


def test_reasks_with_the_error_then_succeeds() -> None:
    r = FakeRouter(["Sure! here you go", '```json\n{"questions": [{"question": "q"}]}\n```'])
    out = run(complete_json(r, [{"role": "user", "content": "go"}], "questions"))
    assert out["questions"][0]["question"] == "q"
    assert len(r.calls) == 2
    reask = r.calls[1][-1]["content"]
    assert "not a valid JSON object" in reask and "ONLY the corrected JSON" in reask


def test_gives_up_after_two_reasks_so_callers_use_their_fallback() -> None:
    r = FakeRouter(["nope", "still nope", '{"cards": []}'])
    assert run(complete_json(r, [{"role": "user", "content": "go"}], "cards")) is None
    assert len(r.calls) == 3
