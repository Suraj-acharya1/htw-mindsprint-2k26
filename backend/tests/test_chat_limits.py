"""Chat requests have length caps (a 12,000-character message was sent to the live server during testing)."""
from __future__ import annotations

from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app
from tests.test_agent_chat import DeterministicHashEmbedder
from tests.test_upgrade_sprint1 import _make_settings


def _client(tmp_path: Path) -> TestClient:
    return TestClient(create_app(settings=_make_settings(tmp_path), embedder=DeterministicHashEmbedder()))


def test_over_long_message_is_rejected_before_any_work(tmp_path: Path) -> None:
    with _client(tmp_path) as c:
        assert c.post("/chat", json={"message": "x" * 4001}).status_code == 422
        assert c.post("/chat", json={"message": "x" * 12000}).status_code == 422
        assert c.post("/chat", json={"message": ""}).status_code == 422


def test_a_message_at_the_limit_is_accepted(tmp_path: Path) -> None:
    with _client(tmp_path) as c:
        with c.stream("POST", "/chat", json={"message": "a " * 2000}) as r:  # 4000 characters
            r.read()
        assert r.status_code == 200


def test_history_and_attachments_are_capped(tmp_path: Path) -> None:
    turn = {"role": "user", "content": "hi"}
    with _client(tmp_path) as c:
        assert c.post("/chat", json={"message": "hi", "history": [turn] * 13}).status_code == 422
        assert c.post("/chat", json={"message": "hi", "history": [{"role": "user", "content": "y" * 20001}]}).status_code == 422
        assert c.post("/chat", json={"message": "hi", "attached_doc_ids": ["d"] * 51}).status_code == 422
        with c.stream("POST", "/chat", json={"message": "hi", "history": [turn] * 12}) as r:  # what the browser sends at most 6
            r.read()
        assert r.status_code == 200
