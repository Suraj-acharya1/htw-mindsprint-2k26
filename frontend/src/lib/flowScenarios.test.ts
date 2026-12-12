import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FLOW_SCENARIOS } from "./flowScenarios.ts";

const seed = JSON.parse(readFileSync(new URL("../../../content/learn_seed.json", import.meta.url), "utf-8"));

test("every Break It scenario points at a real topic and node", () => {
  for (const [topicId, list] of Object.entries(FLOW_SCENARIOS)) {
    const topic = seed.topics.find((t: { id: string }) => t.id === topicId);
    assert.ok(topic, `unknown topic ${topicId}`);
    const ids = new Set(topic.nodes.map((n: { id: string }) => n.id));
    for (const s of list) {
      assert.ok(ids.has(s.nodeId), `${topicId}: unknown node ${s.nodeId}`);
      assert.ok(s.label && s.what && s.fix, `${s.id} needs label, what and fix`);
    }
  }
});

test("scenario ids are unique within a topic", () => {
  for (const list of Object.values(FLOW_SCENARIOS)) {
    assert.equal(new Set(list.map((s) => s.id)).size, list.length);
  }
});
