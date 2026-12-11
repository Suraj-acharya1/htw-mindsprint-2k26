// Run with: node --test src/lib/learnCache.test.ts   (from frontend/, Node 22.6+)
import test from "node:test";
import assert from "node:assert/strict";
import { findCachedAnswer, similarity, type CachedAnswers } from "./learnCache.ts";
import { safeHref } from "./safeUrl.ts";

const cache: CachedAnswers = {
  label: "cached",
  note: "n",
  entries: [
    { id: "q01", question: "What do HTML and CSS each do on a web page?", topic_id: "frontend", answer: "A", sources: [] },
    { id: "q03", question: "What does React do when state changes?", topic_id: "frontend", answer: "B", sources: [] },
  ],
};

test("exact and lightly reworded questions match", () => {
  assert.equal(findCachedAnswer("What does React do when state changes?", cache)?.id, "q03");
  assert.equal(findCachedAnswer("what does react do when its state changes", cache)?.id, "q03");
});

test("unrelated questions never get a cached answer", () => {
  assert.equal(findCachedAnswer("What is the capital of Australia?", cache), null);
  assert.equal(findCachedAnswer("", cache), null);
  assert.equal(findCachedAnswer("React", null), null);
});

test("topic filter is respected", () => {
  assert.equal(findCachedAnswer("What does React do when state changes?", cache, "rag"), null);
});

test("similarity is symmetric and bounded", () => {
  const s = similarity("react state changes", "state changes in react");
  assert.ok(s > 0 && s <= 1);
  assert.equal(similarity("a b", "x y"), 0);
});

test("safeHref only allows http(s)", () => {
  assert.equal(safeHref("https://example.com/a"), "https://example.com/a");
  assert.equal(safeHref("javascript:alert(1)"), null);
  assert.equal(safeHref("data:text/html,x"), null);
  assert.equal(safeHref("not a url"), null);
  assert.equal(safeHref(undefined), null);
});
