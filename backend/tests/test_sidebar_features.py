"""Tests for left-panel (sidebar) endpoints that had no direct coverage:
saved citations, flashcard deck list, upload job list and the document pages endpoint.
Each feature must require login and must never leak data between users."""
from __future__ import annotations

from pathlib import Path

import pytest

from tests.test_htw_learn import _make_client, _signup

CITATION = {
    "doc_id": "doc-1",
    "file_name": "notes.pdf",
    "subject": "Networks",
    "page_number": 4,
    "page_numbers": [4, 5],
    "section_heading": "TCP handshake",
    "parent_id": "p1",
    "child_id": "c1",
    "source_id": 2,
    "rerank_score": 0.83,
    "snippet": "SYN, SYN-ACK, ACK",
    "query": "how does tcp start",
}


@pytest.fixture()
def two_users(tmp_path: Path):
    with _make_client(tmp_path) as client:
        a = _signup(client, "alice@example.com")
        client.cookies.clear()
        b = _signup(client, "bob@example.com")
        client.cookies.clear()
        yield client, a["headers"], b["headers"]


def test_sidebar_endpoints_require_login(two_users) -> None:
    client, _, _ = two_users
    for method, path in (
        ("get", "/citations"),
        ("post", "/citations"),
        ("delete", "/citations/x"),
        ("get", "/flashcards/decks"),
        ("get", "/upload/jobs"),
        ("get", "/documents/x/pages"),
    ):
        r = getattr(client, method)(path)
        assert r.status_code == 401, f"{method.upper()} {path} -> {r.status_code}"


def test_saved_citations_save_list_update_delete(two_users) -> None:
    client, a, _ = two_users
    assert client.get("/citations", headers=a).json() == []

    saved = client.post("/citations", headers=a, json=CITATION)
    assert saved.status_code == 200, saved.text
    cid = saved.json()["id"]
    assert cid

    listed = client.get("/citations", headers=a).json()
    assert [c["id"] for c in listed] == [cid]
    assert listed[0]["file_name"] == "notes.pdf" and listed[0]["page_number"] == 4

    # Saving again with the same id updates in place instead of duplicating.
    again = client.post("/citations", headers=a, json={**CITATION, "id": cid, "snippet": "updated"})
    assert again.status_code == 200
    listed = client.get("/citations", headers=a).json()
    assert len(listed) == 1 and listed[0]["snippet"] == "updated"

    assert client.delete(f"/citations/{cid}", headers=a).json()["status"] == "deleted"
    assert client.delete(f"/citations/{cid}", headers=a).json()["status"] == "not_found"
    assert client.get("/citations", headers=a).json() == []


def test_saved_citations_are_private_per_user(two_users) -> None:
    client, a, b = two_users
    cid = client.post("/citations", headers=a, json=CITATION).json()["id"]
    assert client.get("/citations", headers=b).json() == []
    # Bob cannot delete Alice's citation, and it is still there afterwards.
    assert client.delete(f"/citations/{cid}", headers=b).json()["status"] == "not_found"
    assert len(client.get("/citations", headers=a).json()) == 1


def test_saved_citation_requires_valid_body(two_users) -> None:
    client, a, _ = two_users
    assert client.post("/citations", headers=a, json={"file_name": "x.pdf"}).status_code == 422


def test_flashcard_decks_and_upload_jobs_start_empty_and_private(two_users) -> None:
    client, a, b = two_users
    assert client.get("/flashcards/decks", headers=a).json() == []
    assert client.get("/upload/jobs", headers=a).json() == []
    assert client.get("/upload/jobs", headers=b).json() == []


def test_document_pages_unknown_document_is_404(two_users) -> None:
    client, a, _ = two_users
    r = client.get("/documents/does-not-exist/pages", headers=a)
    assert r.status_code == 404
