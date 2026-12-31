import type { CouncilRequest, ModelProvider, ModelResponse } from "../types.js";

export class AnthropicProvider implements ModelProvider {
  readonly name = "anthropic";
  constructor(private readonly apiKey: string, readonly model: string) {}
  isConfigured(): boolean { return Boolean(this.apiKey); }

  async consult(request: CouncilRequest): Promise<ModelResponse> {
    const started = Date.now();
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": this.apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 1800,
        system: "You are a member of AI Council. Be precise, state assumptions, and distinguish facts from uncertainty.",
        messages: [{ role: "user", content: [request.question, request.context ? `\nContext:\n${request.context}` : ""].join("") }]
      }),
      signal: AbortSignal.timeout(90000)
    });
    if (!response.ok) throw new Error(`Anthropic API ${response.status}: ${(await response.text()).slice(0, 500)}`);
    const data = await response.json() as { content?: Array<{ type: string; text?: string }> };
    const answer = (data.content ?? []).filter((part) => part.type === "text").map((part) => part.text ?? "").join("\n");
    return { provider: this.name, model: this.model, answer: answer || "No text returned.", latencyMs: Date.now() - started, round: "independent" };
  }
}
