import type { CouncilRequest, ModelProvider, ModelResponse } from "../types.js";

export class MockProvider implements ModelProvider {
  readonly name = "mock";
  readonly model = "mock-council-v1";

  async consult(request: CouncilRequest): Promise<ModelResponse> {
    const started = Date.now();
    const answer = [
      "This is a local mock response. Connect a real provider adapter to receive model-generated analysis.",
      `Question: ${request.question}`,
      request.context ? `Context: ${request.context}` : ""
    ].filter(Boolean).join("\n");

    return {
      provider: this.name,
      model: this.model,
      answer,
      latencyMs: Date.now() - started
    };
  }
}
