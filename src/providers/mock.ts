import type { CouncilRequest, ModelProvider, ModelResponse } from "../types.js";

export class MockProvider implements ModelProvider {
  readonly name = "mock";
  readonly model = "mock-council-v1";
  isConfigured(): boolean { return true; }

  async consult(request: CouncilRequest): Promise<ModelResponse> {
    const started = Date.now();
    return {
      provider: this.name,
      model: this.model,
      answer: "This is a local demonstration response, not a live model answer.\n\nQuestion: " + request.question,
      latencyMs: Date.now() - started,
      round: "independent"
    };
  }
}
