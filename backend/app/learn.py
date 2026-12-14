"""HTW Learn module: topics, progress, server-graded quizzes and the cited tutor.

Design (see htw-mindsprint-sprint-pack/htw/docs/05_ARCHITECTURE_SPRINT.md):
- Lesson content is NOT in the database. content/learn_seed.json is loaded into memory at startup.
- Only two small tables exist (htw_progress, htw_quiz_attempts), both in SQLiteStore.
- The tutor (POST /learn/ask) reuses the existing agent against the HTW system account's
  library, so a learner can never retrieve another user's private notes.
- Quiz answers (answer_index, explanation) are never sent before grading.
"""
from __future__ import annotations

import json
import logging
import re
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable, Dict, List, Literal, Optional

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.agent.graph import AgenticRAGGraph
from app.auth import AuthUser
from app.config import BACKEND_DIR, REPO_ROOT, Settings
from app.streaks import streak_stats

logger = logging.getLogger(__name__)

LEARN_NOT_FOUND_MESSAGE = "Not found in the HTW sources."
LEVELS = ("eli5", "student", "engineer")
# Topic id -> subject name used when the library was ingested (scripts/ingest_htw.py).
SUBJECT_NAMES = {"frontend": "HTW Frontend", "rag": "HTW RAG", "ai-tools": "HTW AI Tools"}


# --------------------------------------------------------------------------- content


class LearnContent:
    """In-memory view of learn_seed.json with helpers that keep answers server-side."""

    def __init__(self, data: Dict[str, Any]) -> None:
        self.raw = data
        self.topics: Dict[str, Dict[str, Any]] = {t["id"]: t for t in data.get("topics", [])}
        self.node_topic: Dict[str, str] = {
            n["id"]: t["id"] for t in self.topics.values() for n in t.get("nodes", [])
        }
        self.notes = str(data.get("notes", ""))

    @classmethod
    def load(cls, path: Optional[Path] = None) -> "LearnContent":
        candidates = [p for p in (path, REPO_ROOT / "content" / "learn_seed.json",
                                  BACKEND_DIR / "content" / "learn_seed.json") if p]
        for cand in candidates:
            if Path(cand).is_file():
                with open(cand, "r", encoding="utf-8") as fh:
                    return cls(json.load(fh))
        logger.warning("learn_seed.json not found; /learn/topics will be empty")
        return cls({"topics": []})

    def subject_for(self, topic_id: str) -> str:
        topic = self.topics[topic_id]
        return str(topic.get("subject") or SUBJECT_NAMES.get(topic_id) or f"HTW {topic['title']}")

    def topic_card(self, topic_id: str, done: set[str]) -> Dict[str, Any]:
        t = self.topics[topic_id]
        node_ids = [n["id"] for n in t.get("nodes", [])]
        return {
            "id": t["id"],
            "title": t["title"],
            "category": t.get("category"),
            "summary": t.get("summary"),
            "node_count": len(node_ids),
            "quiz_count": len(t.get("quiz", [])),
            "completed_nodes": sum(1 for n in node_ids if n in done),
        }

    def public_topic(self, topic_id: str, done: set[str]) -> Dict[str, Any]:
        """Full topic for the UI. Quiz questions lose answer_index and explanation."""
        t = self.topics[topic_id]
        out = {k: v for k, v in t.items() if k not in ("quiz", "nodes")}
        out["nodes"] = [dict(n, completed=n["id"] in done) for n in t.get("nodes", [])]
        out["quiz"] = [
            {"id": q["id"], "prompt": q["prompt"], "options": list(q["options"])}
            for q in t.get("quiz", [])
        ]
        out["completed_nodes"] = sum(1 for n in out["nodes"] if n["completed"])
        return out


def grade_quiz(topic: Dict[str, Any], answers: Dict[str, int]) -> Dict[str, Any]:
    """Pure grading, no LLM. Unanswered questions count as wrong."""
    results = []
    score = 0
    for q in topic.get("quiz", []):
        chosen = answers.get(q["id"])
        correct = chosen == q["answer_index"]
        score += 1 if correct else 0
        results.append(
            {
                "question_id": q["id"],
                "chosen_index": chosen,
                "correct_index": q["answer_index"],
                "correct": correct,
                "explanation": q.get("explanation", ""),
            }
        )
    return {"score": score, "total": len(results), "results": results}


# Questions that point at "the thing I am looking at" without naming it.
_VAGUE_PHRASE_RE = re.compile(
    r"\b(get(?:ting)? started|how (?:do|can|should) i (?:start|begin|use|install|set ?up)|"
    r"prerequisites?|pre-?reqs?|need first|before i (?:start|begin)|where (?:do|can) i (?:start|begin)|"
    r"official (?:links?|docs?|resources?)|open[- ]source links?|links? (?:and|or) resources?)\b",
    re.IGNORECASE,
)
_DEICTIC_RE = re.compile(r"\b(this|that|it|these|those|here)\b", re.IGNORECASE)


def question_with_node_context(question: str, node_name: Optional[str], topic_title: str) -> str:
    """Tell retrieval which node the learner is on, but only when the question needs it.

    "How do I get started with this?" means nothing without the node, so we add it.
    "What is RRF?" already names its subject, so we leave it alone (adding the node's
    words could pull retrieval toward the wrong document).
    """
    q = question.strip()
    if not node_name or node_name.lower() in q.lower():
        return q
    vague = bool(_VAGUE_PHRASE_RE.search(q)) or (len(q.split()) <= 10 and bool(_DEICTIC_RE.search(q)))
    return f"{q} (regarding {node_name} in {topic_title})" if vague else q


def compute_streak(date_strings: List[str], today: Optional[datetime] = None) -> int:
    """Consecutive UTC days (ending today or yesterday) with any Learn activity."""
    return int(streak_stats(date_strings, now=today)["streak_days"])


# --------------------------------------------------------------------------- chunk viewer (RAG lab)

_HEADING_RE = re.compile(r"^(#{1,6})\s+(.*)$")
_TOKEN_RE = re.compile(r"[a-z0-9]+")
_STOPWORDS = frozenset("a an and are as at be by do does for from how in is it of on or the to what when why with".split())


def _split_long(start: int, end: int, text: str, max_chars: int) -> List[tuple[int, int]]:
    """Cut an over-long paragraph on whitespace so no piece exceeds max_chars."""
    parts = []
    while end - start > max_chars:
        cut = text.rfind(" ", start, start + max_chars)
        cut = cut if cut > start else start + max_chars
        parts.append((start, cut))
        start = cut + 1 if text[cut:cut + 1] == " " else cut
    parts.append((start, end))
    return parts


def chunk_text(
    text: str, min_chars: int = 600, max_chars: int = 900, overlap: int = 120
) -> List[Dict[str, Any]]:
    """Split by headings and paragraphs, pack to ~600-900 chars, overlap ~120 chars (blueprint section 8).

    Every chunk keeps its heading path and character offsets, so text[start:end] == chunk text.
    """
    blocks: List[tuple[int, int, str]] = []  # (start, end, heading path)
    stack: List[tuple[int, str]] = []
    pos = 0
    for para in re.split(r"(\n\s*\n)", text):
        start, end = pos, pos + len(para)
        pos = end
        body = para.strip()
        if not body or not para.strip("\n \t"):
            continue
        lead = len(para) - len(para.lstrip())
        start += lead
        end = start + len(body)
        m = _HEADING_RE.match(body.splitlines()[0])
        if m:
            level = len(m.group(1))
            stack = [h for h in stack if h[0] < level] + [(level, m.group(2).strip())]
        path = " > ".join(h[1] for h in stack)
        for s, e in _split_long(start, end, text, max_chars):
            blocks.append((s, e, path))

    chunks: List[Dict[str, Any]] = []
    i = 0
    while i < len(blocks):
        first, last, j = blocks[i], blocks[i], i + 1
        while j < len(blocks) and blocks[j][1] - first[0] <= max_chars:
            if last[1] - first[0] >= min_chars and blocks[j][2] != first[2]:
                break  # long enough: do not run on into a different heading
            last = blocks[j]
            j += 1
        start = first[0]
        if chunks:  # overlap: begin a little before, on a word boundary
            o = max(chunks[-1]["start"] + 1, start - overlap)
            while o < start and not text[o - 1].isspace():
                o += 1
            start = o
        chunks.append({"index": len(chunks), "start": start, "end": last[1],
                       "heading": first[2], "text": text[start:last[1]]})
        i = j
    return chunks


def rank_chunks(question: str, chunks: List[Dict[str, Any]], top_k: int = 3) -> List[Dict[str, Any]]:
    """Keyword (BM25) ranking over the lab chunks. A teaching demo, not the production retriever."""
    import math
    from collections import Counter

    def toks(s: str) -> List[str]:
        return [w for w in _TOKEN_RE.findall(s.lower()) if w not in _STOPWORDS]

    q = toks(question)
    docs = [Counter(toks(c["text"])) for c in chunks]
    if not q or not docs:
        return []
    n = len(docs)
    avg_len = (sum(sum(d.values()) for d in docs) / n) or 1.0
    k1, b = 1.5, 0.75
    scores = []
    for d in docs:
        dl = sum(d.values())
        s = 0.0
        for term in set(q):
            df = sum(1 for x in docs if term in x)
            idf = math.log(1 + (n - df + 0.5) / (df + 0.5))  # always positive, even on tiny corpora
            tf = d.get(term, 0)
            s += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * dl / avg_len)) if tf else 0.0
        scores.append(s)
    ranked = sorted(range(n), key=lambda k: scores[k], reverse=True)[:top_k]
    return [{"index": k, "score": round(scores[k], 3)} for k in ranked if scores[k] > 0]


def list_lab_documents(root: Path) -> Dict[str, Path]:
    """Allowlist of library documents the lab may show: id 'topic/file.md' -> path."""
    docs: Dict[str, Path] = {}
    src = root / "sources"
    if src.is_dir():
        for p in sorted(src.glob("*/*.md")):
            docs[f"{p.parent.name}/{p.name}"] = p
    return docs


# --------------------------------------------------------------------------- schemas


class ProgressRequest(BaseModel):
    node_id: str = Field(min_length=1, max_length=80)


class QuizAnswer(BaseModel):
    question_id: str = Field(min_length=1, max_length=80)
    answer_index: int = Field(ge=0, le=9)


class QuizGradeRequest(BaseModel):
    topic_id: str = Field(min_length=1, max_length=80)
    answers: List[QuizAnswer] = Field(max_length=50)


class LabRequest(BaseModel):
    doc_id: str = Field(min_length=1, max_length=120)
    question: Optional[str] = Field(default=None, max_length=300)


class LearnAskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=500)
    topic_id: str = Field(min_length=1, max_length=80)
    node_id: Optional[str] = Field(default=None, max_length=80)
    level: Literal["eli5", "student", "engineer"] = "student"


# --------------------------------------------------------------------------- routes


def content_dir() -> Path:
    """Repo-level content/ locally; backend/content/ when only backend/ is deployed (Render, Docker)."""
    for base in (REPO_ROOT / "content", BACKEND_DIR / "content"):
        if (base / "learn_seed.json").is_file():
            return base
    return REPO_ROOT / "content"


def register_learn_routes(
    app: FastAPI,
    *,
    limiter: Any,
    cfg: Settings,
    get_current_user: Callable[..., Any],
) -> None:
    app.state.learn_content = LearnContent.load(cfg.learn_seed_path)
    rate = cfg.rate_limit_learn

    lab_root = content_dir()

    def lab_docs() -> Dict[str, Path]:
        return list_lab_documents(lab_root)

    def content() -> LearnContent:
        return app.state.learn_content

    def topic_or_404(topic_id: str) -> Dict[str, Any]:
        if topic_id not in content().topics:
            raise HTTPException(status_code=404, detail="Unknown topic.")
        return content().topics[topic_id]

    @app.get("/learn/topics")
    @limiter.limit(rate)
    async def learn_topics(request: Request, user: AuthUser = Depends(get_current_user)):
        done = set(app.state.store.list_learn_progress(user.user_id))
        return [content().topic_card(tid, done) for tid in content().topics]

    @app.get("/learn/topics/{topic_id}")
    @limiter.limit(rate)
    async def learn_topic(topic_id: str, request: Request, user: AuthUser = Depends(get_current_user)):
        topic_or_404(topic_id)
        done = set(app.state.store.list_learn_progress(user.user_id))
        return content().public_topic(topic_id, done)

    @app.post("/learn/progress")
    @limiter.limit(rate)
    async def learn_progress(
        payload: ProgressRequest, request: Request, user: AuthUser = Depends(get_current_user)
    ):
        if payload.node_id not in content().node_topic:
            raise HTTPException(status_code=404, detail="Unknown node.")
        store = app.state.store
        store.mark_learn_progress(user.user_id, payload.node_id)
        return {"node_id": payload.node_id, "completed_nodes": store.list_learn_progress(user.user_id)}

    @app.post("/learn/quiz/grade")
    @limiter.limit(rate)
    async def learn_quiz_grade(
        payload: QuizGradeRequest, request: Request, user: AuthUser = Depends(get_current_user)
    ):
        topic = topic_or_404(payload.topic_id)
        valid_ids = {q["id"] for q in topic.get("quiz", [])}
        answers: Dict[str, int] = {}
        for a in payload.answers:
            if a.question_id not in valid_ids:
                raise HTTPException(status_code=422, detail=f"Unknown question: {a.question_id}")
            if a.question_id in answers:
                raise HTTPException(status_code=422, detail=f"Duplicate answer for {a.question_id}")
            answers[a.question_id] = a.answer_index
        graded = grade_quiz(topic, answers)
        # Earlier attempts on this topic, read before saving this one, so the UI can say "up from 40%".
        earlier = [
            a for a in app.state.store.list_learn_quiz_attempts(user.user_id)
            if a["topic_id"] == payload.topic_id and a["total"] > 0
        ]
        percents = [round(100 * a["score"] / a["total"]) for a in earlier]
        attempt = app.state.store.add_learn_quiz_attempt(
            user.user_id, payload.topic_id, graded["score"], graded["total"]
        )
        return {
            "topic_id": payload.topic_id,
            "attempt_id": attempt["attempt_id"],
            "attempt_number": len(earlier) + 1,
            "previous_percent": percents[0] if percents else None,  # attempts are newest first
            "best_percent_before": max(percents) if percents else None,
            **graded,
        }

    @app.get("/learn/summary")
    @limiter.limit(rate)
    async def learn_summary(
        request: Request, tz_offset: int = 0, user: AuthUser = Depends(get_current_user)
    ):
        """`tz_offset` is the browser's UTC offset in minutes (India = 330), so a day means the user's day."""
        store = app.state.store
        done = set(store.list_learn_progress(user.user_id))
        attempts = store.list_learn_quiz_attempts(user.user_id)
        recent = store.list_learn_recent_questions(user.user_id, limit=5)
        best: Dict[str, Dict[str, int]] = {}
        for a in attempts:
            cur = best.get(a["topic_id"])
            if cur is None or a["score"] / max(1, a["total"]) > cur["score"] / max(1, cur["total"]):
                best[a["topic_id"]] = {"score": a["score"], "total": a["total"]}
        topics = []
        for tid in content().topics:
            card = content().topic_card(tid, done)
            card["best_quiz"] = best.get(tid)
            topics.append(card)
        streak = streak_stats(store.list_activity_timestamps(user.user_id), tz_offset_minutes=tz_offset)
        return {
            "topics": topics,
            "total_nodes": len(content().node_topic),
            "completed_nodes": len(done & set(content().node_topic)),
            "quiz_attempts": attempts[:10],
            "recent_questions": recent,
            "streak_days": streak["streak_days"],
            "longest_streak": streak["longest_streak"],
            "active_today": streak["active_today"],
            "streak_at_risk": streak["streak_at_risk"],
            "last_7_days": streak["last_7_days"],
            "ask_today": store.count_learn_asks_today(user.user_id),
            "ask_limit": cfg.learn_daily_limit,
        }

    @app.get("/learn/eval")
    @limiter.limit(rate)
    async def learn_eval(request: Request, user: AuthUser = Depends(get_current_user)):
        """Measured evaluation results, or an honest 'not measured yet'."""
        path = content_dir() / "eval" / "results.json"
        if not path.is_file():
            return {"available": False}
        try:
            return {"available": True, **json.loads(path.read_text(encoding="utf-8"))}
        except ValueError:
            return {"available": False}

    @app.get("/learn/lab/documents")
    @limiter.limit(rate)
    async def learn_lab_documents(request: Request, user: AuthUser = Depends(get_current_user)):
        return [{"id": k, "topic_id": k.split("/")[0], "name": k.split("/")[1]} for k in lab_docs()]

    @app.post("/learn/lab/chunks")
    @limiter.limit(rate)
    async def learn_lab_chunks(
        payload: LabRequest, request: Request, user: AuthUser = Depends(get_current_user)
    ):
        """Chunk viewer: raw document, chunk boundaries and (optionally) the top-3 chunks for a question."""
        path = lab_docs().get(payload.doc_id)  # allowlist lookup, so no path traversal
        if path is None:
            raise HTTPException(status_code=404, detail="Unknown document.")
        text = path.read_text(encoding="utf-8")
        chunks = chunk_text(text)
        retrieved = rank_chunks(payload.question, chunks) if payload.question else []
        return {
            "doc_id": payload.doc_id,
            "text": text,
            "chunks": chunks,
            "retrieved": retrieved,
            "retriever": "BM25 keyword demo on this one document (the tutor itself uses dense + BM25 hybrid search)",
            "settings": {"min_chars": 600, "max_chars": 900, "overlap": 120},
        }

    @app.post("/learn/ask")
    @limiter.limit(rate)
    async def learn_ask(
        payload: LearnAskRequest, request: Request, user: AuthUser = Depends(get_current_user)
    ) -> StreamingResponse:
        topic = topic_or_404(payload.topic_id)
        if payload.node_id and content().node_topic.get(payload.node_id) != payload.topic_id:
            raise HTTPException(status_code=404, detail="That node is not part of this topic.")
        node_name = next((n.get("name") for n in topic.get("nodes", []) if n["id"] == payload.node_id), None)
        system_user = (cfg.htw_system_user_id or "").strip()
        if not system_user:
            raise HTTPException(
                status_code=503,
                detail="The HTW library is not set up on this server yet (HTW_SYSTEM_USER_ID is missing).",
            )
        store = app.state.store
        if cfg.learn_daily_limit > 0 and store.count_learn_asks_today(user.user_id) >= cfg.learn_daily_limit:
            raise HTTPException(
                status_code=429,
                detail=f"Daily tutor limit reached ({cfg.learn_daily_limit} questions). Try again tomorrow.",
            )
        agent_graph: AgenticRAGGraph = app.state.agent_graph
        subject = content().subject_for(payload.topic_id)
        question = payload.question.strip()
        # What retrieval sees. The learner's own words are still what gets logged below.
        search_query = question_with_node_context(question, node_name, str(topic.get("title", "")))

        async def event_generator():
            started = time.monotonic()
            first_token_ms: Optional[int] = None
            citations: List[Dict[str, Any]] = []
            answer = ""
            try:
                # Retrieval always runs as the HTW system account, never as the learner.
                async for event_type, data in agent_graph.stream_chat(
                    query=search_query,
                    history=[],
                    subject=subject,
                    study_mode="eli5" if payload.level == "eli5" else "study",
                    strict_grounding=True,
                    lock_external=True,  # the tutor never answers from outside the HTW library
                    user_id=system_user,
                    not_found_message=LEARN_NOT_FOUND_MESSAGE,
                ):
                    if event_type == "token" and first_token_ms is None:
                        first_token_ms = int((time.monotonic() - started) * 1000)
                    elif event_type == "citations":
                        citations = list(data.get("citations") or [])
                    elif event_type == "done":
                        answer = str(data.get("answer") or "")
                        grounded = bool(citations) and answer.strip() != LEARN_NOT_FOUND_MESSAGE
                        data = {
                            **data,
                            "grounded": grounded,
                            "refused": not grounded,
                            "level": payload.level,
                            "first_token_ms": first_token_ms,
                            "total_ms": int((time.monotonic() - started) * 1000),
                        }
                    yield f"event: {event_type}\ndata: {json.dumps(data)}\n\n"
            finally:
                try:
                    # Logged even when the client disconnects, so the daily limit cannot be bypassed.
                    store.log_study_activity(
                        user_id=user.user_id,
                        activity_type="learn_ask",
                        subject=subject,
                        topic=question[:200],
                        score=None,
                        metadata={
                            "topic_id": payload.topic_id,
                            "node_id": payload.node_id,
                            "level": payload.level,
                            "grounded": bool(citations) and answer.strip() != LEARN_NOT_FOUND_MESSAGE,
                        },
                    )
                except Exception:  # pragma: no cover - logging must never break the stream
                    logger.exception("could not log learn_ask activity")

        return StreamingResponse(
            event_generator(),
            media_type="text/event-stream",
            headers={"Cache-Control": "no-cache", "Connection": "keep-alive", "X-Accel-Buffering": "no"},
        )
