"""Runs the real scripts/ingest_htw.py against the in-process app (deterministic test embedder, no model download).
Checks the upload protocol, that a second plain run skips, and that --replace swaps documents without duplicating."""
from __future__ import annotations

import importlib.util
import json
from pathlib import Path

import pytest

from app.config import REPO_ROOT
from tests.test_htw_learn import _make_client

SCRIPT = REPO_ROOT / "scripts" / "ingest_htw.py"
API = "http://htw.test"


class _Shim:
    """Stands in for the `requests` module and forwards calls to the FastAPI TestClient."""

    def __init__(self, client) -> None:
        self.client = client

    def _call(self, method: str, url: str, **kw):
        kw.pop("timeout", None)
        return getattr(self.client, method)(url.replace(API, ""), **kw)

    def get(self, url, **kw):
        return self._call("get", url, **kw)

    def post(self, url, **kw):
        return self._call("post", url, **kw)

    def delete(self, url, **kw):
        return self._call("delete", url, **kw)


def _load_script(client, sources: Path, out_root: Path, monkeypatch):
    spec = importlib.util.spec_from_file_location("ingest_htw_under_test", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    monkeypatch.setattr(mod, "requests", _Shim(client))
    monkeypatch.setattr(mod, "API", API)
    monkeypatch.setattr(mod, "EMAIL", "htw-system@example.com")
    monkeypatch.setattr(mod, "PASSWORD", "a-long-private-password")
    monkeypatch.setattr(mod, "SOURCES", sources)
    monkeypatch.setattr(mod, "ROOT", out_root)
    (out_root / "content").mkdir(parents=True, exist_ok=True)
    return mod


@pytest.fixture()
def lib(tmp_path: Path, monkeypatch):
    sources = tmp_path / "content" / "sources" / "rag"
    sources.mkdir(parents=True)
    (sources / "02-chunking.md").write_text(
        "# Chunking\n\nChunking splits a long document into small overlapping pieces so retrieval returns only the "
        "part that answers the question.\n", encoding="utf-8")
    (sources / "03-embeddings.md").write_text(
        "# Embeddings\n\nAn embedding turns text into a vector of numbers so that similar meanings sit close together.\n",
        encoding="utf-8")
    with _make_client(tmp_path / "srv") as client:
        mod = _load_script(client, tmp_path / "content" / "sources", tmp_path, monkeypatch)
        yield client, mod, sources, tmp_path


def _system_headers(mod):
    return mod.login()


def _names(client, headers, subject="HTW RAG"):
    return sorted(d["file_name"] for d in client.get("/documents", params={"subject": subject}, headers=headers).json())


def test_script_uploads_then_skips_then_replaces_without_duplicates(lib, monkeypatch) -> None:
    client, mod, sources, tmp_path = lib

    monkeypatch.setattr("sys.argv", ["ingest_htw.py"])
    mod.main()
    headers = _system_headers(mod)
    assert _names(client, headers) == ["02-chunking.md", "03-embeddings.md"]
    report = json.loads((tmp_path / "content" / "ingested.json").read_text(encoding="utf-8"))
    assert len(report) == 2 and all(r["ok"] for r in report)

    # A plain second run must skip everything that is already there.
    mod.main()
    assert _names(client, headers) == ["02-chunking.md", "03-embeddings.md"]

    # Edit one lesson, then --replace: still exactly one copy of each, and the new text is searchable.
    (sources / "02-chunking.md").write_text(
        "# Chunking\n\nDeep dive: parent child retrieval searches small child chunks but returns the larger parent.\n",
        encoding="utf-8")
    monkeypatch.setattr("sys.argv", ["ingest_htw.py", "--replace"])
    mod.main()
    assert _names(client, headers) == ["02-chunking.md", "03-embeddings.md"]
    found = client.post("/search-test", headers=headers,
                        json={"query": "parent child retrieval returns the larger parent", "subject": "HTW RAG"})
    assert found.status_code == 200, found.text
    assert "larger parent" in json.dumps(found.json())


def test_force_is_documented_as_duplicating_and_replace_exists() -> None:
    text = SCRIPT.read_text(encoding="utf-8")
    assert "--replace" in text and "duplicates" in text
