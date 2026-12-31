import { test } from "node:test";
import assert from "node:assert/strict";
import { AICouncil } from "./council.js";
import type { ModelProvider, ModelResponse } from "./types.js";

class TestProvider implements ModelProvider {
  readonly model = "test-v1";
  constructor(readonly name: string, private readonly answer: string) {}
  isConfigured(): boolean { return true; }
  async consult(): Promise<ModelResponse> {
    return { provider: this.name, model: this.model, answer: this.answer, latencyMs: 1, round: "independent" };
  }
}

test("council collects independent responses and peer reviews", async () => {
  const council = new AICouncil([
    new TestProvider("alpha", "A shared result is useful."),
    new TestProvider("beta", "A shared result can be useful.")
  ], true);
  const result = await council.deliberate({ question: "Evaluate this approach" });
  assert.equal(result.responses.length, 2);
  assert.equal(result.reviews.length, 2);
  assert.ok(result.summary.includes("2 of 2"));
});

test("council rejects an empty question", async () => {
  const council = new AICouncil([new TestProvider("alpha", "answer")]);
  await assert.rejects(() => council.deliberate({ question: " " }), /Question must not be empty/);
});
