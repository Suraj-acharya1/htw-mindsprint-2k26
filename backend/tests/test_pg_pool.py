"""The PostgreSQL connection pool (no real database needed: connections are fakes)."""
from __future__ import annotations

import threading

import pytest

from app.db.pg_pool import PgPool, PoolTimeout


class FakeConn:
    def __init__(self, ping_fails: bool = False) -> None:
        self.closed = False
        self.ping_fails = ping_fails
        self.pings = 0
        self.rollbacks = 0

    def execute(self, sql: str) -> None:
        if self.closed or self.ping_fails:
            raise RuntimeError("server closed the connection")
        self.pings += 1

    def rollback(self) -> None:
        self.rollbacks += 1

    def close(self) -> None:
        self.closed = True


class Clock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now


def make_pool(**kw):
    made: list[FakeConn] = []

    def connect() -> FakeConn:
        c = FakeConn()
        made.append(c)
        return c

    clock = Clock()
    return PgPool(connect, clock=clock, **kw), made, clock


def test_connections_are_reused_instead_of_reopened() -> None:
    pool, made, _ = make_pool(max_size=3)
    for _ in range(10):
        lease = pool.acquire()
        pool.release(lease)
    assert len(made) == 1 and pool.opened == 1


def test_concurrent_use_opens_only_what_it_needs_and_never_exceeds_the_cap() -> None:
    pool, made, _ = make_pool(max_size=2, wait_timeout=0.05)
    a, b = pool.acquire(), pool.acquire()
    assert len(made) == 2
    with pytest.raises(PoolTimeout):
        pool.acquire()  # both busy, third caller waits then gives up with a friendly error
    pool.release(a)
    c = pool.acquire()  # a freed slot is usable again
    assert c.conn is a.conn
    pool.release(b), pool.release(c)


def test_a_broken_connection_is_discarded_and_replaced() -> None:
    pool, made, _ = make_pool(max_size=2)
    lease = pool.acquire()
    pool.release(lease, broken=True)
    assert lease.conn.closed is True
    again = pool.acquire()
    assert again.conn is not lease.conn and len(made) == 2
    pool.release(again)


def test_a_connection_the_server_dropped_while_idle_is_detected_and_replaced() -> None:
    pool, made, clock = make_pool(max_size=2, ping_after=20)
    lease = pool.acquire(); pool.release(lease)
    lease.conn.ping_fails = True  # server went away while it sat idle
    clock.now += 60
    again = pool.acquire()
    assert again.conn is not lease.conn and lease.conn.closed is True and len(made) == 2
    pool.release(again)


def test_a_healthy_idle_connection_is_pinged_not_reopened() -> None:
    pool, made, clock = make_pool(max_size=2, ping_after=20, max_idle=300)
    lease = pool.acquire(); pool.release(lease)
    clock.now += 60
    again = pool.acquire()
    assert again.conn is lease.conn and lease.conn.pings == 1 and len(made) == 1
    pool.release(again)


def test_a_fresh_connection_is_not_pinged() -> None:
    pool, _, clock = make_pool(max_size=2, ping_after=20)
    lease = pool.acquire(); pool.release(lease)
    clock.now += 5
    again = pool.acquire()
    assert again.conn.pings == 0
    pool.release(again)


def test_very_old_or_long_idle_connections_are_recycled() -> None:
    pool, made, clock = make_pool(max_size=2, max_idle=300, max_age=1800)
    lease = pool.acquire(); pool.release(lease)
    clock.now += 301
    again = pool.acquire()
    assert again.conn is not lease.conn and lease.conn.closed is True
    pool.release(again)


def test_a_failed_connect_gives_the_slot_back() -> None:
    calls = {"n": 0}

    def connect() -> FakeConn:
        calls["n"] += 1
        if calls["n"] == 1:
            raise ConnectionError("cannot reach database")
        return FakeConn()

    pool = PgPool(connect, max_size=1, wait_timeout=0.05)
    with pytest.raises(ConnectionError):
        pool.acquire()
    lease = pool.acquire()  # would time out if the failed attempt had leaked its slot
    pool.release(lease)


def test_many_threads_share_a_few_connections() -> None:
    pool, made, _ = make_pool(max_size=3, wait_timeout=5)
    errors: list[BaseException] = []

    def work() -> None:
        try:
            for _ in range(20):
                lease = pool.acquire()
                pool.release(lease)
        except BaseException as exc:  # noqa: BLE001
            errors.append(exc)

    threads = [threading.Thread(target=work) for _ in range(8)]
    [t.start() for t in threads]; [t.join() for t in threads]
    assert not errors and len(made) <= 3


def test_close_all_closes_idle_connections() -> None:
    pool, made, _ = make_pool(max_size=2)
    lease = pool.acquire(); pool.release(lease)
    pool.close_all()
    assert made[0].closed is True


# ----------------------------------------------------------------- the store's Postgres path


class _Cur:
    rowcount = 1

    def fetchone(self):
        return {"n": 1}

    def fetchall(self):
        return [{"n": 1}]


class FakePg(FakeConn):
    def __init__(self) -> None:
        super().__init__()
        self.commits = 0
        self.fail_with: BaseException | None = None

    def execute(self, sql, params=None):  # noqa: D401
        if self.fail_with is not None:
            raise self.fail_with
        return _Cur()

    def commit(self) -> None:
        self.commits += 1


def _store_with(pool):
    from app.db.sqlite_store import SQLiteStore

    store = SQLiteStore.__new__(SQLiteStore)  # skip __init__: it would try to reach a real database
    store.is_postgres = True
    store._pg_pool = pool
    return store


def test_store_commits_and_returns_the_connection_to_the_pool() -> None:
    made: list[FakePg] = []
    pool = PgPool(lambda: made.append(FakePg()) or made[-1], max_size=2)
    store = _store_with(pool)
    for _ in range(5):
        with store._connect() as conn:
            assert conn.execute("SELECT ?", (1,)).fetchone()["n"] == 1
    assert len(made) == 1 and made[0].commits == 5


def test_store_rolls_back_on_a_sql_error_but_keeps_the_connection() -> None:
    made: list[FakePg] = []
    pool = PgPool(lambda: made.append(FakePg()) or made[-1], max_size=2)
    store = _store_with(pool)
    with store._connect() as conn:
        pass
    made[0].fail_with = ValueError("bad sql")
    with pytest.raises(ValueError):
        with store._connect() as conn:
            conn.execute("SELECT 1")
    assert made[0].rollbacks == 1 and made[0].closed is False
    made[0].fail_with = None
    with store._connect():
        pass
    assert len(made) == 1  # re-used after an ordinary SQL error


def test_store_drops_the_connection_after_a_connection_error() -> None:
    import psycopg

    made: list[FakePg] = []
    pool = PgPool(lambda: made.append(FakePg()) or made[-1], max_size=2)
    store = _store_with(pool)
    with store._connect():
        pass
    made[0].fail_with = psycopg.OperationalError("server closed the connection unexpectedly")
    with pytest.raises(psycopg.OperationalError):
        with store._connect() as conn:
            conn.execute("SELECT 1")
    assert made[0].closed is True
    with store._connect():
        pass
    assert len(made) == 2  # a fresh connection replaced the dead one
