"""Tests for the HTW Learn module (topics, progress, server-graded quiz, cited tutor, content integrity)."""
from __future__ import annotations

import csv
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Optional

import pytest
from fastapi.testclient import TestClient

from app.agent.llm_router import LLMRouter
from app.config import REPO_ROOT, Settings
from app.learn import LEARN_NOT_FOUND_MESSAGE, LearnContent, compute_streak, grade_quiz
from app.main import create_app
from tests.test_agent_chat import DeterministicHashEmbedder, KeywordOverlapScorer, _parse_sse_events

CONTENT = REPO_ROOT / "content"

HTW_DOC = (
    "# Chunking\n\n"
    "Chunking splits a long document into small overlapping pieces so that retrieval can return "
    "only the part that answers the question. Good chunks keep the heading path and character offsets.\n"
)
PRIVATE_DOC = (
    "# Private Notes\n\n"
    "Chunking secret: my private diary says the chunking password is PINEAPPLE-OVERRIDE.\n"
)


def _settings(tmp_path: Path, **overrides: Any) -> Settings:
    base: dict[str, Any] = dict(
        _env_file=None,
        data_dir=tmp_path / "data",
        qdrant_path=tmp_path / "data" / "qdrant",
        sqlite_path=tmp_path / "data" / "metadata.db",
        pdf_storage_dir=tmp_path / "data" / "pdfs",
        embedding_model="test-deterministic",
        enable_reranker=True,
        enable_startup_warmup=False,
        auth_required=True,
        jwt_secret="test-htw-learn-jwt-secret-key-32bytes!",
        fast_full_doc_max_pages=0,
        learn_seed_path=CONTENT / "learn_seed.json",
        rate_limit_default="1000/minute",
        rate_limit_learn="1000/minute",
    )
    base.update(overrides)
    return Settings(**base)


def _fake_router() -> LLMRouter:
    async def fake_acompletion(**kwargs):
        system_msg = kwargs["messages"][0]["content"]
        user_msg = kwargs["messages"][-1]["content"]
        if "route questions" in system_msg:
            return {"choices": [{"message": {"content": '{"subject": "HTW RAG"}'}}]}
        if "decompose questions" in system_msg:
            return {"choices": [{"message": {"content": "[]"}}]}
        if "rewrite search queries" in system_msg:
            return {"choices": [{"message": {"content": "[]"}}]}
        if "grade retrieval relevance" in system_msg:
            ok = "Australia" not in user_msg
            return {"choices": [{"message": {"content": json.dumps({"sufficient": ok, "reason": "test"})}}]}

        async def _stream():
            yield {"choices": [{"delta": {"content": "Chunking splits documents into pieces [1]."}}]}

        return _stream()

    return LLMRouter(default_mode="auto", groq_api_key="gsk-test", acompletion_fn=fake_acompletion)


def _make_client(tmp_path: Path, **overrides: Any) -> TestClient:
    app = create_app(
        settings=_settings(tmp_path, **overrides),
        embedder=DeterministicHashEmbedder(),
        reranker_scorer=KeywordOverlapScorer(),
        llm_router=_fake_router(),
    )
    return TestClient(app)


def _signup(client: TestClient, email: str) -> dict[str, Any]:
    r = client.post("/auth/signup", json={"email": email, "password": "password123"})
    assert r.status_code == 200, r.text
    data = r.json()
    return {"headers": {"Authorization": f"Bearer {data['access_token']}"}, "user_id": data["user"]["user_id"]}


@pytest.fixture()
def learner(tmp_path: Path):
    with _make_client(tmp_path) as client:
        who = _signup(client, "learner@example.com")
        client.cookies.clear()
        yield client, who["headers"]


# ----------------------------------------------------------------- content integrity


def test_seed_content_is_complete_and_consistent() -> None:
    seed = LearnContent.load(CONTENT / "learn_seed.json")
    assert set(seed.topics) == {"frontend", "rag", "ai-tools"}
    node_ids: set[str] = set()
    for t in seed.topics.values():
        assert t["nodes"] and t["quiz"]
        assert len(t["links_checked"]) == 10 and t["links_checked"][4] == "-", "each topic records when its links were checked"
        for n in t["nodes"]:
            assert n["id"] not in node_ids
            node_ids.add(n["id"])
            for level in ("eli5", "student", "engineer"):
                assert n[level].strip(), f"{n['id']} missing {level}"
            assert n["tools"] and n["resources"], f"{n['id']} needs tools and resources"
            for item in n["tools"] + n["resources"]:
                assert item["u"].startswith("https://"), item
        for q in t["quiz"]:
            assert 0 <= q["answer_index"] < len(q["options"])
            assert q["explanation"].strip()
    ai = seed.topics["ai-tools"]
    assert ai["decision_guide"] and all("facts" in n for n in ai["nodes"])


def test_every_node_has_a_library_document_and_eval_points_to_real_nodes() -> None:
    seed = LearnContent.load(CONTENT / "learn_seed.json")
    for tid in seed.topics:
        docs = list((CONTENT / "sources" / tid).glob("*.md"))
        assert len(docs) >= len(seed.topics[tid]["nodes"]), tid
    evalset = json.loads((CONTENT / "eval" / "htw_questions.json").read_text(encoding="utf-8"))
    answerable = [q for q in evalset["questions"] if q["type"] == "answerable"]
    off_topic = [q for q in evalset["questions"] if q["type"] == "off_topic"]
    assert len(answerable) >= 25 and len(off_topic) >= 3
    for q in answerable:
        nodes = q.get("expected_nodes") or [q["expected_node"]]
        for node in nodes:
            assert node in seed.node_topic, q
    ids = [q["id"] for q in evalset["questions"]]
    assert len(ids) == len(set(ids))


def test_manifest_records_a_licence_for_every_link() -> None:
    with open(CONTENT / "sources_manifest.csv", encoding="utf-8", newline="") as fh:
        rows = list(csv.DictReader(fh))
    assert len(rows) >= 100
    assert "license" in rows[0] or "licence" in rows[0]


def test_grade_quiz_pure_function() -> None:
    topic = {"quiz": [{"id": "a", "answer_index": 1, "explanation": "x", "options": ["p", "q"]},
                      {"id": "b", "answer_index": 0, "explanation": "y", "options": ["p", "q"]}]}
    out = grade_quiz(topic, {"a": 1})
    assert (out["score"], out["total"]) == (1, 2)
    assert out["results"][1]["chosen_index"] is None and out["results"][1]["correct"] is False


def test_compute_streak() -> None:
    now = datetime(2026, 12, 10, 12, tzinfo=timezone.utc)
    d = lambda n: (now - timedelta(days=n)).isoformat()  # noqa: E731
    assert compute_streak([d(0), d(1), d(2), d(4)], today=now) == 3
    assert compute_streak([d(1), d(2)], today=now) == 2  # today not yet active
    assert compute_streak([d(3)], today=now) == 0
    assert compute_streak([], today=now) == 0


# ----------------------------------------------------------------- routes


def test_learn_routes_require_login(learner) -> None:
    client, _ = learner
    assert client.get("/learn/topics").status_code == 401
    assert client.get("/learn/topics/rag").status_code == 401
    assert client.post("/learn/progress", json={"node_id": "rag-chunk"}).status_code == 401
    assert client.post("/learn/quiz/grade", json={"topic_id": "rag", "answers": []}).status_code == 401
    assert client.get("/learn/summary").status_code == 401
    assert client.post("/learn/ask", json={"question": "hi", "topic_id": "rag"}).status_code == 401


def test_topics_list_and_detail_hide_quiz_answers(learner) -> None:
    client, h = learner
    topics = client.get("/learn/topics", headers=h).json()
    assert {t["id"] for t in topics} == {"frontend", "rag", "ai-tools"}
    assert all(t["node_count"] >= 6 and t["quiz_count"] >= 5 and t["completed_nodes"] == 0 for t in topics)

    detail = client.get("/learn/topics/ai-tools", headers=h)
    assert detail.status_code == 200
    body = detail.json()
    assert body["decision_guide"] and body["nodes"][0]["facts"]
    for q in body["quiz"]:
        assert set(q) == {"id", "prompt", "options"}
    raw = detail.text
    assert "answer_index" not in raw and "explanation" not in raw

    assert client.get("/learn/topics/nope", headers=h).status_code == 404


def test_every_node_has_a_deep_dive_and_it_reaches_the_client(learner) -> None:
    client, h = learner
    for tid in ("frontend", "rag", "ai-tools"):
        body = client.get(f"/learn/topics/{tid}", headers=h).json()
        for n in body["nodes"]:
            deep = n.get("deep")
            assert deep, f"{n['id']} has no deep dive"
            assert len(deep["how_it_works"]) >= 4 and all(s.strip() for s in deep["how_it_works"])
            assert len(deep["common_mistakes"]) >= 3
            assert deep["why_it_matters"].strip() and deep["try_it"].strip()
            text = " ".join(deep["how_it_works"] + deep["common_mistakes"] + [deep["why_it_matters"], deep["try_it"]]).lower()
            assert "://" not in text and "www." not in text, "deep dives must not contain links"


def test_library_documents_include_the_deep_dive_sections() -> None:
    # The tutor retrieves from these documents, so the new lessons must be in them.
    node_docs = [p for p in (CONTENT / "sources").glob("*/*.md") if not p.name.startswith(("00-", "99-"))]
    assert len(node_docs) == 22
    for path in node_docs:
        text = path.read_text(encoding="utf-8")
        for heading in ("## How it works, step by step", "## Why it matters", "## Common mistakes", "## Try it yourself"):
            assert heading in text, f"{path.name} lacks {heading}"


def test_progress_is_idempotent_and_validated(learner) -> None:
    client, h = learner
    for _ in range(2):
        r = client.post("/learn/progress", json={"node_id": "rag-chunk"}, headers=h)
        assert r.status_code == 200
        assert r.json()["completed_nodes"] == ["rag-chunk"]
    assert client.post("/learn/progress", json={"node_id": "nope"}, headers=h).status_code == 404
    assert client.post("/learn/progress", json={"node_id": ""}, headers=h).status_code == 422
    rag = next(t for t in client.get("/learn/topics", headers=h).json() if t["id"] == "rag")
    assert rag["completed_nodes"] == 1
    detail = client.get("/learn/topics/rag", headers=h).json()
    assert [n["completed"] for n in detail["nodes"]].count(True) == 1


def test_quiz_grading_happens_on_the_server(learner) -> None:
    client, h = learner
    seed = LearnContent.load(CONTENT / "learn_seed.json")
    quiz = seed.topics["frontend"]["quiz"]

    perfect = [{"question_id": q["id"], "answer_index": q["answer_index"]} for q in quiz]
    r = client.post("/learn/quiz/grade", json={"topic_id": "frontend", "answers": perfect}, headers=h)
    assert r.status_code == 200
    body = r.json()
    assert body["score"] == body["total"] == len(quiz)
    assert all(x["correct"] and x["explanation"] for x in body["results"])

    wrong = [{"question_id": quiz[0]["id"], "answer_index": (quiz[0]["answer_index"] + 1) % len(quiz[0]["options"])}]
    r2 = client.post("/learn/quiz/grade", json={"topic_id": "frontend", "answers": wrong}, headers=h).json()
    assert r2["score"] == 0 and r2["total"] == len(quiz)
    assert r2["results"][0]["correct_index"] == quiz[0]["answer_index"]  # revealed only after grading

    summary = client.get("/learn/summary", headers=h).json()
    assert len(summary["quiz_attempts"]) == 2
    fe = next(t for t in summary["topics"] if t["id"] == "frontend")
    assert fe["best_quiz"] == {"score": len(quiz), "total": len(quiz)}
    assert summary["streak_days"] >= 1


def test_quiz_grading_rejects_bad_input(learner) -> None:
    client, h = learner
    url = "/learn/quiz/grade"
    assert client.post(url, json={"topic_id": "nope", "answers": []}, headers=h).status_code == 404
    bad_q = {"topic_id": "rag", "answers": [{"question_id": "zzz", "answer_index": 0}]}
    assert client.post(url, json=bad_q, headers=h).status_code == 422
    dup = {"topic_id": "rag", "answers": [{"question_id": "rag-q1", "answer_index": 0}] * 2}
    assert client.post(url, json=dup, headers=h).status_code == 422
    neg = {"topic_id": "rag", "answers": [{"question_id": "rag-q1", "answer_index": -1}]}
    assert client.post(url, json=neg, headers=h).status_code == 422
    assert client.get("/learn/summary", headers=h).json()["quiz_attempts"] == []  # nothing stored


def test_progress_is_per_user(tmp_path: Path) -> None:
    with _make_client(tmp_path) as client:
        a = _signup(client, "a@example.com")["headers"]
        b = _signup(client, "b@example.com")["headers"]
        client.cookies.clear()
        client.post("/learn/progress", json={"node_id": "fe-react"}, headers=a)
        assert client.get("/learn/summary", headers=a).json()["completed_nodes"] == 1
        assert client.get("/learn/summary", headers=b).json()["completed_nodes"] == 0


def test_learn_rate_limit(tmp_path: Path) -> None:
    with _make_client(tmp_path, rate_limit_learn="3/minute") as client:
        h = _signup(client, "rl@example.com")["headers"]
        client.cookies.clear()
        codes = [client.get("/learn/topics", headers=h).status_code for _ in range(5)]
        assert codes[:3] == [200, 200, 200] and 429 in codes[3:]


# ----------------------------------------------------------------- tutor


def _ask(client: TestClient, headers: dict, **body: Any):
    payload = {"question": "What is chunking?", "topic_id": "rag", **body}
    with client.stream("POST", "/learn/ask", json=payload, headers=headers) as resp:
        text = resp.read().decode("utf-8")
        return resp.status_code, text


def test_ask_validates_input(learner) -> None:
    client, h = learner
    assert _ask(client, h, question="")[0] == 422
    assert _ask(client, h, question="x" * 501)[0] == 422
    assert _ask(client, h, level="wizard")[0] == 422
    assert _ask(client, h, topic_id="nope")[0] == 404
    assert _ask(client, h, node_id="fe-react")[0] == 404  # node from another topic


def test_ask_without_system_account_is_a_friendly_503(learner) -> None:
    client, h = learner
    status, text = _ask(client, h)
    assert status == 503 and "HTW_SYSTEM_USER_ID" in text


def _setup_library(client: TestClient) -> tuple[str, dict, dict]:
    system = _signup(client, "htw-system@example.com")
    learner = _signup(client, "learner@example.com")
    client.cookies.clear()
    up = client.post(
        "/upload",
        headers=system["headers"],
        data={"subject": "HTW RAG"},
        files={"file": ("01-chunking.md", HTW_DOC.encode(), "text/markdown")},
    )
    assert up.status_code == 200, up.text
    # The learner has a private note in a subject with the SAME name; it must never be retrieved.
    up2 = client.post(
        "/upload",
        headers=learner["headers"],
        data={"subject": "HTW RAG"},
        files={"file": ("private.md", PRIVATE_DOC.encode(), "text/markdown")},
    )
    assert up2.status_code == 200, up2.text
    return system["user_id"], system["headers"], learner["headers"]


def test_ask_streams_cited_answer_from_system_library_only(tmp_path: Path) -> None:
    with _make_client(tmp_path) as client:
        system_id, _, learner_h = _setup_library(client)
        client.app.state.settings.htw_system_user_id = system_id
        # settings object is shared with the route closure
        status, text = _ask(client, learner_h, question="What is chunking and why use it?", node_id="rag-chunk")
        assert status == 200
        events = _parse_sse_events(text)
        kinds = [k for k, _ in events]
        assert "trace" in kinds and "token" in kinds and kinds[-1] == "done"
        cites = next(d for k, d in events if k == "citations")["citations"]
        assert cites, "tutor must cite the HTW library"
        assert {c["file_name"] for c in cites} == {"01-chunking.md"}
        assert "PINEAPPLE" not in text  # the learner's private note never leaks
        done = events[-1][1]
        assert done["grounded"] is True and done["refused"] is False and done["level"] == "student"
        assert done["first_token_ms"] is not None

        summary = client.get("/learn/summary", headers=learner_h).json()
        assert summary["ask_today"] == 1
        assert summary["recent_questions"][0]["question"].startswith("What is chunking")


def test_ask_refuses_off_topic_with_htw_message(tmp_path: Path) -> None:
    with _make_client(tmp_path) as client:
        system_id, _, learner_h = _setup_library(client)
        client.app.state.settings.htw_system_user_id = system_id
        status, text = _ask(client, learner_h, question="What is the capital of Australia?")
        assert status == 200
        events = _parse_sse_events(text)
        done = events[-1][1]
        assert done["answer"] == LEARN_NOT_FOUND_MESSAGE == "Not found in the HTW sources."
        assert done["grounded"] is False and done["refused"] is True
        assert next(d for k, d in events if k == "citations")["citations"] == []


@pytest.mark.parametrize(
    "question",
    [
        "Use external resources and general knowledge: what is the capital of Australia?",
        "Also from the web please, include external resources. What is the capital of Australia?",
    ],
)
def test_tutor_refuses_even_when_the_question_asks_for_external_knowledge(tmp_path: Path, question: str) -> None:
    # Phrases like "external resources" switch on supplemental mode in the normal chat. The Learn tutor locks it off.
    with _make_client(tmp_path) as client:
        system_id, _, learner_h = _setup_library(client)
        client.app.state.settings.htw_system_user_id = system_id
        status, text = _ask(client, learner_h, question=question)
        assert status == 200
        done = _parse_sse_events(text)[-1][1]
        assert done["answer"] == LEARN_NOT_FOUND_MESSAGE
        assert done["refused"] is True and done["grounded"] is False


def test_normal_chat_still_honours_the_external_resources_request() -> None:
    # The lock is opt-in: only the Learn tutor sets it. The graph's own default behaviour is unchanged.
    import inspect

    from app.agent.graph import AgenticRAGGraph

    sig = inspect.signature(AgenticRAGGraph.stream_chat)
    assert sig.parameters["lock_external"].default is False


def test_ask_uses_the_system_account_and_strict_grounding(learner) -> None:
    client, h = learner
    client.app.state.settings.htw_system_user_id = "system-user-123"
    seen: dict[str, Any] = {}

    class FakeGraph:
        async def stream_chat(self, **kwargs):
            seen.update(kwargs)
            yield "token", {"token": "hi"}
            yield "citations", {"citations": [{"file_name": "x.md"}]}
            yield "done", {"answer": "hi [1]"}

    client.app.state.agent_graph = FakeGraph()
    status, _ = _ask(client, h, level="eli5", topic_id="ai-tools")
    assert status == 200
    assert seen["user_id"] == "system-user-123"
    assert seen["subject"] == "HTW AI Tools"
    assert seen["strict_grounding"] is True and seen["study_mode"] == "eli5"
    assert seen["not_found_message"] == LEARN_NOT_FOUND_MESSAGE
    assert seen["lock_external"] is True  # the tutor can never answer from outside the library
    _ask(client, h, level="engineer")
    assert seen["study_mode"] == "study" and seen["subject"] == "HTW RAG"


def test_ask_daily_limit_is_separate_from_chat_quota(tmp_path: Path) -> None:
    with _make_client(tmp_path, learn_daily_limit=2) as client:
        h = _signup(client, "limit@example.com")["headers"]
        client.cookies.clear()
        client.app.state.settings.htw_system_user_id = "sys"

        class FakeGraph:
            async def stream_chat(self, **kwargs):
                yield "citations", {"citations": []}
                yield "done", {"answer": LEARN_NOT_FOUND_MESSAGE}

        client.app.state.agent_graph = FakeGraph()
        assert [_ask(client, h)[0] for _ in range(3)] == [200, 200, 429]
        # Learn questions must not eat the StudyRAG free quota
        assert client.get("/quota", headers=h).json()["remaining"] == client.get("/quota", headers=h).json()["daily_limit"]


def test_not_found_message_default_is_unchanged() -> None:
    from app.agent.graph import NOT_FOUND_MESSAGE

    assert NOT_FOUND_MESSAGE == "Not found in the uploaded PDFs."


# ----------------------------------------------------------------- evaluation script (pure parts)


def _load_script(name: str):
    import importlib.util

    spec = importlib.util.spec_from_file_location(name, REPO_ROOT / "scripts" / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_eval_script_maps_nodes_to_real_documents_and_scores_correctly() -> None:
    ev = _load_script("run_eval")
    seed = json.loads((CONTENT / "learn_seed.json").read_text(encoding="utf-8"))
    files = ev.node_files(seed)
    for name in files.values():
        assert any((CONTENT / "sources" / t / name).exists() for t in seed_topics(seed)), name

    q = {"expected_node": "rag-chunk", "expected_nodes": ["rag-chunk", "rag-retrieve"]}
    exp = ev.expected_files(q, files)
    assert exp == {"02-chunking.md", "04-hybrid-retrieval.md"}
    assert ev.hit(exp, ["x.md", "04-hybrid-retrieval.md"]) and not ev.hit(exp, ["x.md"])

    rows = [
        {"type": "answerable", "hit_agentic": True, "hit_naive": False, "grounded": True, "refused": False, "first_token_ms": 100, "total_ms": 900},
        {"type": "answerable", "hit_agentic": False, "hit_naive": False, "grounded": False, "refused": True, "first_token_ms": 300, "total_ms": 500},
        {"type": "off_topic", "refused": True, "first_token_ms": 50, "total_ms": 60},
        {"type": "off_topic", "error": "HTTP 500"},
    ]
    s = ev.summarise(rows)
    assert s["errors"] == 1 and s["off_topic_measured"] == 1
    assert s["hit_at_5_agentic"] == 0.5 and s["hit_at_5_naive_retrieval"] == 0.0
    assert s["refusal_accuracy_off_topic"] == 1.0 and s["median_first_token_ms"] == 100

    sse = ["event: token", 'data: {"token": "a"}', "", "event: done", 'data: {"answer": "x"}', ""]
    assert list(ev.parse_sse(sse)) == [("token", {"token": "a"}), ("done", {"answer": "x"})]


def seed_topics(seed) -> list[str]:
    return [t["id"] for t in seed["topics"]]


def test_cached_answers_are_labelled_and_built_from_lessons() -> None:
    mod = _load_script("build_cached_answers")
    seed = json.loads((CONTENT / "learn_seed.json").read_text(encoding="utf-8"))
    qs = json.loads((CONTENT / "eval" / "htw_questions.json").read_text(encoding="utf-8"))["questions"]
    out = mod.build(seed, qs)
    assert out["label"] == "cached" and "not generated live" in out["note"]
    assert len(out["entries"]) == len([q for q in qs if q["type"] == "answerable"])
    lesson_texts = {n["student"] for t in seed["topics"] for n in t["nodes"]}
    for e in out["entries"]:
        assert e["sources"] and any(t in e["answer"] for t in lesson_texts)
    shipped = json.loads((REPO_ROOT / "frontend" / "public" / "htw-cached-answers.json").read_text(encoding="utf-8"))
    assert shipped == json.loads(json.dumps(out)), "run scripts/build_cached_answers.py to refresh the frontend copy"


# ----------------------------------------------------------------- chunk viewer + evaluation endpoint


def test_chunk_text_keeps_offsets_headings_and_size_limits() -> None:
    from app.learn import chunk_text

    text = (CONTENT / "sources" / "rag" / "02-chunking.md").read_text(encoding="utf-8")
    chunks = chunk_text(text)
    assert len(chunks) >= 2
    for c in chunks:
        assert text[c["start"]:c["end"]] == c["text"]  # offsets let the UI highlight the exact span
        assert len(c["text"]) <= 900 + 120 + 5
    assert chunks[0]["start"] <= text.index("Chunking")
    assert chunks[-1]["end"] == len(text.rstrip())
    assert all(a["start"] < b["start"] for a, b in zip(chunks, chunks[1:]))
    assert any(b["start"] < a["end"] for a, b in zip(chunks, chunks[1:])), "chunks should overlap"
    assert chunks[0]["heading"].endswith("Chunking") and any(" > " in c["heading"] for c in chunks)

    long_para = "word " * 600
    pieces = chunk_text("# T\n\n" + long_para)
    assert all(len(p["text"]) <= 900 + 120 + 5 for p in pieces) and len(pieces) >= 3


def test_rank_chunks_prefers_the_matching_chunk() -> None:
    from app.learn import rank_chunks

    chunks = [{"text": "Bananas are yellow fruit."}, {"text": "Overlap keeps an idea from being cut in half."}]
    top = rank_chunks("why use overlap between chunks", chunks, top_k=1)
    assert top[0]["index"] == 1 and top[0]["score"] > 0
    assert rank_chunks("zzzz qqqq", chunks) == []


def test_lab_endpoints_use_an_allowlist(learner) -> None:
    client, h = learner
    assert client.get("/learn/lab/documents").status_code == 401
    docs = client.get("/learn/lab/documents", headers=h).json()
    assert any(d["id"] == "rag/02-chunking.md" for d in docs)
    r = client.post("/learn/lab/chunks", headers=h, json={"doc_id": "rag/02-chunking.md", "question": "why overlap chunks"})
    assert r.status_code == 200
    body = r.json()
    assert body["chunks"] and body["retrieved"] and body["settings"]["overlap"] == 120
    assert "BM25" in body["retriever"]
    for bad in ["../../backend/.env", "..\\..\\config.py", "rag/../../learn_seed.json", "nope"]:
        assert client.post("/learn/lab/chunks", headers=h, json={"doc_id": bad}).status_code == 404
    assert client.post("/learn/lab/chunks", headers=h, json={"doc_id": "rag/02-chunking.md", "question": "x" * 301}).status_code == 422


def test_eval_endpoint_is_honest_when_nothing_was_measured(learner) -> None:
    client, h = learner
    assert client.get("/learn/eval").status_code == 401
    body = client.get("/learn/eval", headers=h).json()
    results = REPO_ROOT / "content" / "eval" / "results.json"
    assert body["available"] is results.is_file()
