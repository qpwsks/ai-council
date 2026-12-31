import type { CouncilRequest, ModelProvider, ModelResponse } from "../types.js";

export class OpenAIProvider implements ModelProvider {
  readonly name = "openai";
  constructor(private readonly apiKey: string, readonly model: string) {}
  isConfigured(): boolean { return Boolean(this.apiKey); }

  async consult(request: CouncilRequest): Promise<ModelResponse> {
    const started = Date.now();
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        input: [
          { role: "system", content: "You are a member of AI Council. Be precise, state assumptions, and distinguish facts from uncertainty." },
          { role: "user", content: [request.question, request.context ? `\nContext:\n${request.context}` : ""].join("") }
        ]
      }),
      signal: AbortSignal.timeout(90000)
    });
    if (!response.ok) throw new Error(`OpenAI API ${response.status}: ${(await response.text()).slice(0, 500)}`);
    const data = await response.json() as { output_text?: string };
    return { provider: this.name, model: this.model, answer: data.output_text ?? "No text returned.", latencyMs: Date.now() - started, round: "independent" };
  }
}
