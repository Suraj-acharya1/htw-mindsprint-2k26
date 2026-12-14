"""Uploads are indexed one at a time, so two documents can never use memory together (free 512 MB server)."""
from __future__ import annotations

import io
import time
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app
from tests.test_agent_chat import DeterministicHashEmbedder
from tests.test_upgrade_sprint1 import _make_settings


def _status(client: TestClient, job_id: str) -> str:
    return client.get(f"/upload/status/{job_id}").json()["status"]


def _post(client: TestClient, name: str) -> str:
    res = client.post(
        "/upload",
        data={"subject": "OS", "background": "true"},
        files={"file": (name, io.BytesIO(f"# {name}\n\nSome notes about {name}.".encode()), "text/markdown")},
    )
    assert res.status_code == 202, res.text
    return res.json()["job_id"]


def test_second_upload_waits_for_the_first_and_both_finish(tmp_path: Path) -> None:
    app = create_app(settings=_make_settings(tmp_path), embedder=DeterministicHashEmbedder())
    with TestClient(app) as client:
        gate = app.state.ingest_gate
        client.portal.call(gate.acquire)  # pretend another document is being indexed right now
        try:
            first, second = _post(client, "a.md"), _post(client, "b.md")
            time.sleep(0.5)
            assert _status(client, first) == "queued" and _status(client, second) == "queued"
        finally:
            client.portal.call(gate.release)

        for job in (first, second):
            for _ in range(200):
                if _status(client, job) in ("completed", "failed"):
                    break
                time.sleep(0.05)
            assert _status(client, job) == "completed"
        assert len(client.get("/documents").json()) == 2


def test_the_gate_lets_only_one_in(tmp_path: Path) -> None:
    app = create_app(settings=_make_settings(tmp_path), embedder=DeterministicHashEmbedder())
    with TestClient(app):
        assert app.state.ingest_gate._value == 1  # noqa: SLF001 - checking the configured size
