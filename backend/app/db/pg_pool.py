"""A small, dependency-free connection pool for PostgreSQL (Supabase).

Why: the store used to open a brand-new connection for every query. Over the internet
that costs a TCP + TLS + login round trip (about 0.4 to 0.5 s) each time, so one page
that runs six queries spent about 3 s just connecting. Re-using a few connections
removes that cost.

The pool knows nothing about psycopg: it only needs `connect()` to return an object
with `.closed`, `.execute(sql)`, `.rollback()` and `.close()`. That keeps it testable.
"""
from __future__ import annotations

import logging
import threading
import time
from dataclasses import dataclass
from typing import Any, Callable, List, Optional

logger = logging.getLogger(__name__)


@dataclass
class Lease:
    conn: Any
    created: float
    last_used: float


class PoolTimeout(RuntimeError):
    """Every connection is busy and none became free in time."""


class PgPool:
    def __init__(
        self,
        connect: Callable[[], Any],
        max_size: int = 5,
        ping_after: float = 20.0,
        max_idle: float = 300.0,
        max_age: float = 1800.0,
        wait_timeout: float = 30.0,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self._connect = connect
        self._ping_after = ping_after
        self._max_idle = max_idle
        self._max_age = max_age
        self._wait_timeout = wait_timeout
        self._clock = clock
        self._slots = threading.BoundedSemaphore(max(1, int(max_size)))
        self._idle: List[Lease] = []
        self._lock = threading.Lock()
        self.opened = 0  # how many real connections were ever made (useful in tests and logs)

    @staticmethod
    def _close_quietly(conn: Any) -> None:
        try:
            conn.close()
        except Exception:  # noqa: BLE001 - closing a dead connection may itself fail
            pass

    def _healthy(self, lease: Lease) -> bool:
        now = self._clock()
        if getattr(lease.conn, "closed", False):
            return False
        if now - lease.created > self._max_age or now - lease.last_used > self._max_idle:
            return False
        if now - lease.last_used > self._ping_after:
            # Idle a while: one cheap round trip tells us if the server dropped it.
            try:
                lease.conn.execute("SELECT 1")
                lease.conn.rollback()
            except Exception:  # noqa: BLE001
                return False
        return True

    def acquire(self) -> Lease:
        if not self._slots.acquire(timeout=self._wait_timeout):
            raise PoolTimeout("The database is busy. Please try again in a moment.")
        try:
            while True:
                with self._lock:
                    lease: Optional[Lease] = self._idle.pop() if self._idle else None
                if lease is None:
                    break
                if self._healthy(lease):
                    return lease
                self._close_quietly(lease.conn)
            conn = self._connect()
            self.opened += 1
            now = self._clock()
            return Lease(conn=conn, created=now, last_used=now)
        except BaseException:
            self._slots.release()
            raise

    def release(self, lease: Lease, broken: bool = False) -> None:
        try:
            if broken or getattr(lease.conn, "closed", False):
                self._close_quietly(lease.conn)
            else:
                lease.last_used = self._clock()
                with self._lock:
                    self._idle.append(lease)
        finally:
            self._slots.release()

    def close_all(self) -> None:
        with self._lock:
            leases, self._idle = self._idle, []
        for lease in leases:
            self._close_quietly(lease.conn)
