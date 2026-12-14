"""The tutor knows which node the learner tapped, when the question needs it."""
from __future__ import annotations

from typing import Any

import pytest

from app.learn import question_with_node_context
from tests.test_htw_learn import _ask, learner  # noqa: F401  (fixture re-used)

NODE, TOPIC = "React", "Frontend: What Runs in Your Browser"


@pytest.mark.parametrize(
    "question",
    [
        "How do I get started with this?",
        "What do I need first?",
        "What are the prerequisites?",
        "Where do I begin?",
        "Can you explain this?",
        "How do I use it?",
        "Where are the official links and resources?",
        "How can I install and set up?",
    ],
)
def test_vague_questions_get_the_node_added(question: str) -> None:
    out = question_with_node_context(question, NODE, TOPIC)
    assert out.startswith(question) and f"regarding {NODE}" in out and TOPIC in out


@pytest.mark.parametrize(
    "question",
    [
        "What is reciprocal rank fusion and why is it used when merging two ranked lists of results?",
        "Why does overlap help when chunking?",
        "What is Hugging Face and what are Spaces?",
        "Explain how a re-render updates the DOM in React",  # already names the node
    ],
)
def test_specific_questions_are_left_alone(question: str) -> None:
    assert question_with_node_context(question, NODE, TOPIC) == question


def test_no_node_means_no_change() -> None:
    assert question_with_node_context("How do I get started with this?", None, TOPIC) == "How do I get started with this?"
    assert question_with_node_context("  hello  ", "", TOPIC) == "hello"


def test_a_long_question_that_merely_says_it_is_not_treated_as_vague() -> None:
    q = "What is reciprocal rank fusion and how does it combine a dense list with a keyword list in one ranking?"
    assert question_with_node_context(q, NODE, TOPIC) == q


def _capture(client) -> dict[str, Any]:
    client.app.state.settings.htw_system_user_id = "system-user-123"
    seen: dict[str, Any] = {}

    class FakeGraph:
        async def stream_chat(self, **kwargs):
            seen.update(kwargs)
            yield "token", {"token": "hi"}
            yield "citations", {"citations": [{"file_name": "x.md"}]}
            yield "done", {"answer": "hi [1]"}

    client.app.state.agent_graph = FakeGraph()
    return seen


def test_route_sends_the_node_to_retrieval_only_for_vague_questions(learner) -> None:  # noqa: F811
    client, h = learner
    seen = _capture(client)
    body = {"topic_id": "frontend", "node_id": "fe-react"}

    status, _ = _ask(client, h, question="How do I get started with this?", **body)
    assert status == 200
    assert "regarding React" in seen["query"] and seen["query"].startswith("How do I get started with this?")

    _ask(client, h, question="What is the DOM?", **body)
    assert seen["query"] == "What is the DOM?"

    _ask(client, h, question="How do I get started with this?", topic_id="frontend")  # no node tapped
    assert seen["query"] == "How do I get started with this?"
    assert seen["lock_external"] is True  # the lock is unaffected


def test_the_learners_own_words_are_what_gets_logged(learner) -> None:  # noqa: F811
    client, h = learner
    _capture(client)
    _ask(client, h, question="What do I need first?", topic_id="frontend", node_id="fe-react")
    recent = client.get("/learn/summary", headers=h).json()["recent_questions"]
    assert recent[0]["question"] == "What do I need first?"
