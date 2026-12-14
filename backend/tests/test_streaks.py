"""Daily streaks, the 7-day strip, and the quiz feedback fields that power the encouragement messages."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from app.learn import LearnContent
from app.streaks import clamp_offset, streak_stats
from tests.test_htw_learn import CONTENT, learner  # noqa: F401  (fixture re-used)

NOW = datetime(2026, 12, 11, 3, 0, tzinfo=timezone.utc)  # 08:30 in India (UTC+5:30)


def _at(days_ago: int, hour: int = 12) -> str:
    return (NOW.replace(hour=hour) - timedelta(days=days_ago)).isoformat()


# ----------------------------------------------------------------- pure logic


def test_streak_counts_consecutive_days_and_remembers_the_longest() -> None:
    stats = streak_stats([_at(0), _at(1), _at(2), _at(5), _at(6), _at(7), _at(8)], now=NOW)
    assert stats["streak_days"] == 3
    assert stats["longest_streak"] == 4
    assert stats["active_today"] is True
    assert stats["streak_at_risk"] is False
    assert stats["total_active_days"] == 7


def test_streak_is_at_risk_until_a_whole_day_is_missed() -> None:
    yesterday_only = streak_stats([_at(1), _at(2)], now=NOW)
    assert yesterday_only["streak_days"] == 2
    assert yesterday_only["active_today"] is False
    assert yesterday_only["streak_at_risk"] is True

    broken = streak_stats([_at(2), _at(3)], now=NOW)  # nothing yesterday or today
    assert broken["streak_days"] == 0
    assert broken["streak_at_risk"] is False
    assert broken["longest_streak"] == 2  # the record survives a broken streak

    assert streak_stats([], now=NOW)["streak_days"] == 0


def test_a_day_means_the_users_own_day_not_utc() -> None:
    # 20:30 UTC on 10 Dec is 02:00 on 11 Dec in India, so it is "today" for an Indian user.
    ts = [datetime(2026, 12, 10, 20, 30, tzinfo=timezone.utc).isoformat()]
    assert streak_stats(ts, now=NOW)["active_today"] is False
    assert streak_stats(ts, now=NOW, tz_offset_minutes=330)["active_today"] is True


def test_last_seven_days_strip_ends_today() -> None:
    stats = streak_stats([_at(0), _at(2)], now=NOW)
    strip = stats["last_7_days"]
    assert len(strip) == 7
    assert strip[-1] == {"date": "2026-12-11", "active": True}
    assert strip[-3]["active"] is True and strip[-2]["active"] is False
    assert strip[0]["date"] == "2026-12-05"


def test_bad_timestamps_and_offsets_never_crash() -> None:
    stats = streak_stats(["", "not a date", "2026-12-11", "2026-12-10T12:00:00Z"], now=NOW)
    assert stats["streak_days"] == 2
    assert clamp_offset(10**9) == 14 * 60 and clamp_offset(-10**9) == -14 * 60 and clamp_offset(None) == 0


# ----------------------------------------------------------------- routes


def test_summary_streak_fields_and_quiz_feedback(learner) -> None:  # noqa: F811
    client, h = learner
    fresh = client.get("/learn/summary", headers=h).json()
    assert fresh["streak_days"] == 0 and fresh["active_today"] is False and fresh["streak_at_risk"] is False
    assert len(fresh["last_7_days"]) == 7

    quiz = LearnContent.load(CONTENT / "learn_seed.json").topics["frontend"]["quiz"]
    wrong = [{"question_id": quiz[0]["id"], "answer_index": (quiz[0]["answer_index"] + 1) % len(quiz[0]["options"])}]
    perfect = [{"question_id": q["id"], "answer_index": q["answer_index"]} for q in quiz]

    first = client.post("/learn/quiz/grade", json={"topic_id": "frontend", "answers": wrong}, headers=h).json()
    assert first["attempt_number"] == 1
    assert first["previous_percent"] is None and first["best_percent_before"] is None

    second = client.post("/learn/quiz/grade", json={"topic_id": "frontend", "answers": perfect}, headers=h).json()
    assert second["attempt_number"] == 2
    assert second["previous_percent"] == 0 and second["best_percent_before"] == 0

    third = client.post("/learn/quiz/grade", json={"topic_id": "frontend", "answers": wrong}, headers=h).json()
    assert third["previous_percent"] == 100 and third["best_percent_before"] == 100

    other = client.post("/learn/quiz/grade", json={"topic_id": "rag", "answers": []}, headers=h).json()
    assert other["attempt_number"] == 1  # attempts are counted per topic

    after = client.get("/learn/summary?tz_offset=0", headers=h).json()
    assert after["streak_days"] == 1 and after["longest_streak"] == 1
    assert after["active_today"] is True and after["streak_at_risk"] is False
    assert after["last_7_days"][-1]["active"] is True


def test_finishing_a_node_counts_and_dashboard_agrees_with_learn(learner) -> None:  # noqa: F811
    client, h = learner
    assert client.post("/learn/progress", json={"node_id": "rag-chunk"}, headers=h).status_code == 200
    learn = client.get("/learn/summary", headers=h).json()
    dash = client.get("/dashboard", headers=h).json()
    assert learn["streak_days"] == dash["streak_days"] == 1
    for key in ("longest_streak", "active_today", "streak_at_risk", "last_7_days", "total_active_days"):
        assert key in dash
    assert dash["last_7_days"] == learn["last_7_days"]


def test_wild_timezone_offsets_are_clamped_not_rejected(learner) -> None:  # noqa: F811
    client, h = learner
    assert client.get("/learn/summary?tz_offset=99999999", headers=h).status_code == 200
    assert client.get("/dashboard?tz_offset=-99999999", headers=h).status_code == 200
    assert client.get("/learn/summary?tz_offset=abc", headers=h).status_code == 422
