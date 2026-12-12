/**
 * "Break It" scenarios for the Learn node map. Each one names the step where the flow stops and
 * explains what went wrong and how to fix it. Plain data, shown as text only.
 * Keys are topic ids, then each scenario points at a node id from content/learn_seed.json.
 */
export interface FlowScenario {
  id: string;
  nodeId: string;
  label: string;
  what: string;
  fix: string;
}

export const FLOW_SCENARIOS: Record<string, FlowScenario[]> = {
  frontend: [
    {
      id: "js-error",
      nodeId: "fe-javascript",
      label: "Uncaught script error",
      what: "A thrown error stops the rest of that script, so the page loads but nothing after the error runs.",
      fix: "Open DevTools, read the red error and its line number in the Console, fix that line, then reload.",
    },
    {
      id: "build-fails",
      nodeId: "fe-build-tools",
      label: "Build fails",
      what: "A missing package or a code error makes the build exit with an error, so no files are produced to deploy.",
      fix: "Read the first error in the build output, install or fix what it names, then run the build again.",
    },
    {
      id: "stale-cache",
      nodeId: "fe-hosting",
      label: "Stale CDN cache",
      what: "The CDN keeps serving the old files until its cache expires, so visitors do not see your new deploy.",
      fix: "Give built files hashed names, or clear the CDN cache after each deploy.",
    },
  ],
  rag: [
    {
      id: "bad-chunks",
      nodeId: "rag-chunk",
      label: "Chunks cut mid-idea",
      what: "Chunks that are too big blur the meaning, and chunks cut in the middle of an idea lose their context.",
      fix: "Split on headings and paragraphs, keep chunks to a sensible size, and add a little overlap.",
    },
    {
      id: "nothing-retrieved",
      nodeId: "rag-retrieve",
      label: "Nothing relevant found",
      what: "Search returns no useful chunks, so any answer would be a guess with no evidence behind it.",
      fix: "Combine keyword and meaning search, check the question wording, and confirm the document was ingested.",
    },
    {
      id: "grader-rejects",
      nodeId: "rag-grade",
      label: "Grader rejects the chunks",
      what: "The grader finds the retrieved chunks do not support the question, so the system must not invent an answer.",
      fix: "Correct behaviour: rewrite the query and retry once, then say the answer was not found in the sources.",
    },
  ],
  "ai-tools": [
    {
      id: "rate-limit",
      nodeId: "ai-llm-apis",
      label: "Rate limit (HTTP 429)",
      what: "Free tiers cap how many requests you can send, so extra calls are refused with a 429 error.",
      fix: "Wait and retry with backoff, cache repeated answers, or switch to another provider.",
    },
    {
      id: "model-too-big",
      nodeId: "ai-local-runners",
      label: "Model too big for memory",
      what: "A local model needs more RAM or video memory than the machine has, so it fails to load or runs very slowly.",
      fix: "Pick a smaller model or a quantized (compressed) version of the same model.",
    },
    {
      id: "wrong-embeddings",
      nodeId: "ai-vector-db",
      label: "Mixed embedding models",
      what: "Vectors made by different embedding models cannot be compared, so search results become meaningless.",
      fix: "Use one embedding model for everything, and re-embed all stored documents if you change it.",
    },
  ],
};
