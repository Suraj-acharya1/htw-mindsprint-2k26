"""Daily study streaks. Pure functions, no database or app imports.

A "day" is the user's own calendar day: the browser sends its UTC offset, so an
activity at 1 a.m. in India does not count as the previous (UTC) day.
"""
from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from typing import Any, Dict, Iterable, List, Optional

MAX_OFFSET_MINUTES = 14 * 60  # UTC+14 (Kiribati) to UTC-12 fits inside +-14h


def clamp_offset(minutes: Optional[int]) -> int:
    """Keep a client-supplied UTC offset inside the real range of time zones."""
    if minutes is None:
        return 0
    return max(-MAX_OFFSET_MINUTES, min(MAX_OFFSET_MINUTES, int(minutes)))


def _parse(value: str) -> Optional[datetime]:
    text = (value or "").strip()
    if not text:
        return None
    try:
        dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError:
        try:
            dt = datetime.fromisoformat(text[:10])
        except ValueError:
            return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def streak_stats(
    timestamps: Iterable[str],
    now: Optional[datetime] = None,
    tz_offset_minutes: int = 0,
) -> Dict[str, Any]:
    """Current and longest streak, whether today is done, and a 7-day activity strip.

    The current streak ends today if the user was active today, otherwise
    yesterday (so it only breaks once a whole day has been missed). `at_risk`
    means there is a streak to lose and today is still empty.
    """
    offset = timedelta(minutes=clamp_offset(tz_offset_minutes))
    now_utc = (now or datetime.now(timezone.utc))
    if now_utc.tzinfo is None:
        now_utc = now_utc.replace(tzinfo=timezone.utc)
    today: date = (now_utc.astimezone(timezone.utc) + offset).date()

    days = set()
    for raw in timestamps:
        dt = _parse(raw)
        if dt is not None:
            days.add((dt + offset).date())

    active_today = today in days
    cursor = today if active_today else today - timedelta(days=1)
    current = 0
    while cursor in days:
        current += 1
        cursor -= timedelta(days=1)

    longest = run = 0
    previous: Optional[date] = None
    for d in sorted(days):
        run = run + 1 if previous is not None and d - previous == timedelta(days=1) else 1
        longest = max(longest, run)
        previous = d

    last_7: List[Dict[str, Any]] = [
        {"date": (today - timedelta(days=i)).isoformat(), "active": (today - timedelta(days=i)) in days}
        for i in range(6, -1, -1)
    ]
    return {
        "streak_days": current,
        "longest_streak": max(longest, current),
        "active_today": active_today,
        "streak_at_risk": current > 0 and not active_today,
        "total_active_days": len(days),
        "last_7_days": last_7,
    }
