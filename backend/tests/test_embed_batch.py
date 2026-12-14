"""The FastEmbed provider keeps its batches small and embeds one document at a time (free-tier memory)."""
from __future__ import annotations

import threading
import time

import pytest

from app.ingestion import indexer
from app.ingestion.indexer import FastEmbedProvider, _embed_batch_size


class _Vec:
    def tolist(self):
        return [0.0]


class _StubModel:
    def __init__(self):
        self.batch_sizes = []
        self.active = 0
        self.max_active = 0
        self._lock = threading.Lock()

    def embed(self, texts, batch_size):
        self.batch_sizes.append(batch_size)
        with self._lock:
            self.active += 1
            self.max_active = max(self.max_active, self.active)
        time.sleep(0.05)
        with self._lock:
            self.active -= 1
        return [_Vec() for _ in texts]


def _provider(stub):
    p = FastEmbedProvider("BAAI/bge-small-en-v1.5")
    p._model = stub
    return p


def test_default_batch_is_small(monkeypatch) -> None:
    monkeypatch.delenv("EMBED_BATCH_SIZE", raising=False)
    stub = _StubModel()
    _provider(stub).embed_documents(["a", "b", "c"])
    assert stub.batch_sizes == [4]


@pytest.mark.parametrize("raw,expected", [("16", 16), ("0", 1), ("9999", 128), ("abc", 4), ("", 4)])
def test_batch_size_is_configurable_and_clamped(monkeypatch, raw, expected) -> None:
    monkeypatch.setenv("EMBED_BATCH_SIZE", raw)
    assert _embed_batch_size() == expected


def test_two_documents_are_never_embedded_at_the_same_time() -> None:
    stub = _StubModel()
    p = _provider(stub)
    threads = [threading.Thread(target=p.embed_documents, args=(["x", "y"],)) for _ in range(4)]
    [t.start() for t in threads]
    [t.join() for t in threads]
    assert stub.max_active == 1


def test_empty_input_does_not_touch_the_model() -> None:
    stub = _StubModel()
    assert _provider(stub).embed_documents([]) == []
    assert stub.batch_sizes == []


class _FakeTextEmbedding:
    calls: list = []

    def __init__(self, **kwargs):
        _FakeTextEmbedding.calls.append(kwargs)


def _load(monkeypatch, env):
    import sys, types

    _FakeTextEmbedding.calls = []
    monkeypatch.setitem(sys.modules, "fastembed", types.SimpleNamespace(TextEmbedding=_FakeTextEmbedding))
    if env is None:
        monkeypatch.delenv("ONNX_MEM_ARENA", raising=False)
    else:
        monkeypatch.setenv("ONNX_MEM_ARENA", env)
    FastEmbedProvider("BAAI/bge-small-en-v1.5")._get_model()
    return _FakeTextEmbedding.calls[-1]


def test_memory_arena_is_off_by_default(monkeypatch) -> None:
    assert _load(monkeypatch, None).get("enable_cpu_mem_arena") is False


def test_memory_arena_can_be_turned_back_on(monkeypatch) -> None:
    assert "enable_cpu_mem_arena" not in _load(monkeypatch, "1")


def test_older_fastembed_without_the_option_still_loads(monkeypatch) -> None:
    import sys, types

    class _Old:
        def __init__(self, model_name):  # no **kwargs: rejects enable_cpu_mem_arena
            self.ok = True

    monkeypatch.setitem(sys.modules, "fastembed", types.SimpleNamespace(TextEmbedding=_Old))
    monkeypatch.delenv("ONNX_MEM_ARENA", raising=False)
    assert FastEmbedProvider("BAAI/bge-small-en-v1.5")._get_model().ok is True
